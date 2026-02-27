import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import WaterRate from "../models/WaterRate.js";
import { addRate } from "../controllers/WaterRateController.js";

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
  await WaterRate.deleteMany();
});

describe("WaterRate Controller - addRate", () => {
  let req, res;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  test("should add a new water rate successfully", async () => {
    req.body = {
      minUnit: 0,
      maxUnit: 100,
      rate: 2,
      serviceCharge: 10,
    };

    await addRate(req, res);

    // Check the DB
    const rateInDb = await WaterRate.findOne({ minUnit: 0, maxUnit: 100 });
    expect(rateInDb).not.toBeNull();
    expect(rateInDb.rate).toBe(2);
    expect(rateInDb.serviceCharge).toBe(10);

    // Check response
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: "New rate added successfully" });
  });

  test("should return 500 if saving fails", async () => {
    req.body = {
      minUnit: 0,
      maxUnit: 100,
      rate: 2,
      serviceCharge: 10,
    };

    // Mock save to throw an error
    jest.spyOn(WaterRate.prototype, "save").mockRejectedValue(new Error("DB error"));

    await addRate(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: expect.any(Error) });

    // Restore the original save method
    WaterRate.prototype.save.mockRestore();
  });
});