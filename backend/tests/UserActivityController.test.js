import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import UserActivity from "../models/UserActivity.js";
import Activity from "../models/Activity.js";

import {
  getAllUserActivities,
  createUserActivity,
  updateUserActivity,
  deleteUserActivity,
} from "../controllers/UserActivityController.js";

// MOCK external services & utils
jest.mock("../services/AiSuggestionService.js", () => ({
  generateWaterSuggestion: jest.fn(() => Promise.resolve()),
}));

jest.mock("../services/WaterQualityService.js", () => ({
  updateDailyWaterQuality: jest.fn(() => Promise.resolve()),
}));

jest.mock("../utils/pollutionCalculator.js", () => ({
  calculatePollution: jest.fn(() => 42),
}));

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await UserActivity.deleteMany();
  await Activity.deleteMany();
});

// Mock Express req/res
const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockReq = (data) => ({
  params: data.params || {},
  body: data.body || {},
});


// -------------- Test cases -----------------

test("getAllUserActivities returns 404 when no data", async () => {
  const req = mockReq({});
  const res = mockRes();

  await getAllUserActivities(req, res);

  expect(res.status).toHaveBeenCalledWith(404);
});


test("createUserActivity creates activity with predefined method", async () => {
  const activity = await Activity.create({
      name: "Bus Washing",
      category: "outdoor",
      methods: [
        {
          method_code: "BUCKET",
          label: "Bucket",
          water_quantity: 40,
        },
        { method_code: "PRESSURE_WASHER", label: "Pressure washer", water_quantity: 20 },
      ],
      pollution_base_score: 6,
      reusability_status: "reusable",
    });

  const req = mockReq({
    body: {
      userId: new mongoose.Types.ObjectId(),
      activityId: activity._id,
      method_code: "BUCKET",
      is_custom: false,
      uses_detergent: true,
      date: new Date(),
    },
  });

  const res = mockRes();

  await createUserActivity(req, res);

  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "User activity created successfully",
      data: expect.objectContaining({
        water_used: 40,
        pollution_impact: 42,
      }),
    })
  );
});


test("createUserActivity uses custom water input", async () => {
  const activity = await Activity.create({
      name: "Bus Washing",
      category: "outdoor",
      methods: [
        {
          method_code: "BUCKET",
          label: "Bucket",
          water_quantity: 40,
        },
        { method_code: "PRESSURE_WASHER", label: "Pressure washer", water_quantity: 20 },
      ],
      pollution_base_score: 6,
      reusability_status: "reusable",
    });

  const req = mockReq({
    body: {
      userId: new mongoose.Types.ObjectId(),
      activityId: activity._id,
      water_input: 50,
      is_custom: true,
      uses_detergent: false,
      date: new Date(),
    },
  });

  const res = mockRes();

  await createUserActivity(req, res);

  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        water_used: 50,
      }),
    })
  );
});


test("updateUserActivity returns 404 if not found", async () => {
  const req = mockReq({
    params: { id: new mongoose.Types.ObjectId() },
    body: {},
  });
  const res = mockRes();

  await updateUserActivity(req, res);

  expect(res.status).toHaveBeenCalledWith(404);
});


test("updateUserActivity updates successfully", async () => {
  const activity = await Activity.create({
      name: "Bus Washing",
      category: "outdoor",
      methods: [
        {
          method_code: "BUCKET",
          label: "Bucket",
          water_quantity: 40,
        },
        { method_code: "PRESSURE_WASHER", label: "Pressure washer", water_quantity: 20 },
      ],
      pollution_base_score: 6,
      reusability_status: "reusable",
    });

  const userActivity = await UserActivity.create({
    userId: new mongoose.Types.ObjectId(),
    activityId: activity._id,
    water_used: 20,
    is_custom: false,
    uses_detergent: false,
    pollution_impact: 10,
    date: new Date(),
  });

  const req = mockReq({
    params: { id: userActivity._id },
    body: {
      userId: userActivity.userId,
      activityId: activity._id,
      method_code: "BUCKET",
      is_custom: false,
      uses_detergent: true,
      date: new Date(),
    },
  });

  const res = mockRes();

  await updateUserActivity(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "User activity updated successfully",
    })
  );
});


test("deleteUserActivity deletes successfully", async () => {
  const userActivity = await UserActivity.create({
    userId: new mongoose.Types.ObjectId(),
    activityId: new mongoose.Types.ObjectId(),
    water_used: 10,
    is_custom: true,
    uses_detergent: false,
    pollution_impact: 5,
    date: new Date(),
  });

  const req = mockReq({ params: { id: userActivity._id } });
  const res = mockRes();

  await deleteUserActivity(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith({
    message: "User activity deleted successfully",
  });
});
