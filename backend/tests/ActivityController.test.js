import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import Activity from "../models/Activity.js";
import {
  getActivity,
  getAllActivities,
  createActivity,
  updateActivity,
  deleteActivity,
} from "../controllers/ActivityController.js";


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
  await Activity.deleteMany();
});

// Mock req/res
const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockReq = (data) => {
  return { params: data.params || {}, body: data.body || {} };
};


// -------------- Test cases -----------------

test("createActivity successfully creates a new activity", async () => {
  const req = mockReq({
    body: {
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
    },
  });
  const res = mockRes();

  await createActivity(req, res);

  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "Activity created successfully",
      data: expect.objectContaining({ name: "Bus Washing" }),
    })
  );
});

test("getAllActivities returns all activities", async () => {
  await Activity.create({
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

  const req = mockReq({});
  const res = mockRes();

  await getAllActivities(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(
    expect.arrayContaining([expect.objectContaining({ name: "Bus Washing" })])
  );
});

test("getActivity returns activity by id", async () => {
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

  const req = mockReq({ params: { id: activity._id.toString() } });
  const res = mockRes();

  await getActivity(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({ name: "Bus Washing" })
  );
});


test("updateActivity updates an existing activity", async () => {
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
    params: { id: activity._id.toString() },
    body: {
      name: "Bus Wash",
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
    }
  });
  const res = mockRes();

  await updateActivity(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "Activity updated successfully",
      data: expect.objectContaining({ name: "Bus Wash" }),
    })
  );
});

test("deleteActivity deletes an activity", async () => {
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

  const req = mockReq({ params: { id: activity._id.toString() } });
  const res = mockRes();

  await deleteActivity(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith({
    message: "Activity deleted successfully",
  });
});