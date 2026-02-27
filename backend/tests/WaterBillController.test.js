import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import MeterReading from "../models/MeterReading.js";
import WaterBill from "../models/WaterBill.js";
import WaterRate from "../models/WaterRate.js";
import { calcBill } from "../controllers/WaterBillController.js";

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
  await MeterReading.deleteMany();
  await WaterBill.deleteMany();
  await WaterRate.deleteMany();
});

describe("WaterBill Controller - calcBill", () => {
  let req, res;
  let userId;

  beforeEach(() => {
    userId = new mongoose.Types.ObjectId();

    req = { params: {}, body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  test("should return existing bill if found", async () => {
    await WaterBill.create({
      userId,
      meterName: "M1",
      month: 2,
      year: 2026,
      startingUnits: 0,
      endingUnits: 50,
      totalUnits: 50,
      serviceCharge: 20,
      amount: 120,
    });

    req.params.id = userId.toString();
    req.body = { date: "2026-02-15", meterName: "M1" };

    await calcBill(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ ExistingBill: expect.objectContaining({ amount: 120 }) });
  });

  test("should calculate and save new bill if not found", async () => {
    await MeterReading.insertMany([
      { userId, meterName: "M1", timeStamp: new Date("2026-02-01"), reading: 0 },
      { userId, meterName: "M1", timeStamp: new Date("2026-02-28"), reading: 50 },
    ]);

    await WaterRate.create({
      minUnit: 0,
      maxUnit: 100,
      rate: 2,
      serviceCharge: 10,
    });

    req.params.id = userId.toString();
    req.body = { date: "2026-02-15", meterName: "M1" };

    await calcBill(req, res);

    const savedBill = await WaterBill.findOne({ userId, meterName: "M1", month: 2 });

    expect(savedBill).not.toBeNull();
    expect(savedBill.amount).toBe(110);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: "New Bill added successfully" });
  });

  test("should return 500 if any error occurs", async () => {
    req.params.id = userId.toString();
    req.body = { date: "invalid-date", meterName: "M1" };

    await calcBill(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: "Error while calculating the Water bill" });
  });
});