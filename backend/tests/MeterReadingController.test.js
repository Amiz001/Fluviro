import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import MeterReading from "../models/MeterReading.js";
import WaterMeter from "../models/WaterMeter.js";
import { addReading, loadReadings, removeReading, updateReading } from "../controllers/MeterReadingController.js";
import { checkLimit } from "../utils/usageUtil.js";

// Mock external helper
jest.mock("../utils/usageUtil.js");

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
  await WaterMeter.deleteMany();
});

describe("MeterReading Controller", () => {
  let req, res;
  let userId;

  beforeEach(() => {
    userId = new mongoose.Types.ObjectId();

    req = {
      body: {},
      params: {},
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    jest.clearAllMocks();
  });

  describe("addReading", () => {
    test("should return 404 if water meter not found", async () => {
      req.body = { userId, meterName: "M1", timeStamp: new Date(), reading: 10 };
      checkLimit.mockResolvedValue(false);

      await addReading(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Water meter not found" });
    });

    test("should return 400 if duplicate reading", async () => {
      const timeStamp = new Date();
      await WaterMeter.create({
        userId,
        meterName: "M1",
        location: { locationName: "Home", lat: 0, lon: 0 },
      });
      await MeterReading.create({ userId, meterName: "M1", timeStamp, reading: 10 });

      req.body = { userId, meterName: "M1", timeStamp, reading: 15 };
      checkLimit.mockResolvedValue(false);

      await addReading(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Duplicate reading detected. A record with the same timestamp already exists",
      });
    });

    test("should add a new reading successfully", async () => {
      await WaterMeter.create({
        userId,
        meterName: "M1",
        location: { locationName: "Home", lat: 0, lon: 0 },
      });
      const timeStamp = new Date();

      req.body = { userId, meterName: "M1", timeStamp, reading: 12 };
      checkLimit.mockResolvedValue(false);

      await addReading(req, res);

      const readingInDb = await MeterReading.findOne({ userId, meterName: "M1", timeStamp });

      expect(readingInDb).not.toBeNull();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: "New reading added successfully" });
    });

    test("should return 400 if usage limit exceeded", async () => {
      await WaterMeter.create({
        userId,
        meterName: "M1",
        location: { locationName: "Home", lat: 0, lon: 0 },
      });
      const timeStamp = new Date();

      req.body = { userId, meterName: "M1", timeStamp, reading: 50 };
      checkLimit.mockResolvedValue(true);

      await addReading(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Usage limit exceeded for the given meter" });
    });
  });

  describe("loadReadings", () => {
    test("should return all readings", async () => {
      await MeterReading.create({ userId, meterName: "M1", timeStamp: new Date(), reading: 10 });

      await loadReadings(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.any(Array));
      expect(res.json.mock.calls[0][0].length).toBe(1);
    });
  });

  describe("removeReading", () => {
    test("should return 400 if ID not provided", async () => {
      req.params = {};
      await removeReading(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    test("should remove a reading successfully", async () => {
      const reading = await MeterReading.create({
        userId,
        meterName: "M1",
        timeStamp: new Date(),
        reading: 10,
      });

      req.params = { id: reading._id };

      await removeReading(req, res);

      const deleted = await MeterReading.findById(reading._id);
      expect(deleted).toBeNull();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: "Meter reading removed" });
    });
  });

  describe("updateReading", () => {
    test("should return 400 if oldMeterName missing", async () => {
      req.params = { id: userId.toString() };
      req.body = { newMeterName: "M2", reading: 15 };

      await updateReading(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Current meterName is required to identify the reading",
      });
    });

    test("should update reading successfully", async () => {
      await MeterReading.create({
        userId,
        meterName: "M1",
        timeStamp: new Date(),
        reading: 10,
      });

      req.params = { id: userId.toString() };
      req.body = { oldMeterName: "M1", newMeterName: "M2", reading: 20 };

      await updateReading(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json.mock.calls[0][0].message).toBe("Meter reading updated");
      expect(res.json.mock.calls[0][0].meter.meterName).toBe("M2");
      expect(res.json.mock.calls[0][0].meter.reading).toBe(20);
    });
  });
});