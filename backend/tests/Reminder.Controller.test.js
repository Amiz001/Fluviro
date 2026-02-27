import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import {
  createReminder,
  normalizeTime,
} from "../controllers/ReminderController.js";
import Reminder from "../models/Reminder.js";
import WaterMeter from "../models/WaterMeter.js";

let mongoServer;

const mockRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn(),
});

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Reminder.deleteMany({});
  await WaterMeter.deleteMany({});
  jest.restoreAllMocks();
});


describe("normalizeTime", () => {
  it("should normalize 12-hour time", () => {
    expect(normalizeTime("8:30 AM")).toBe("08:30");
  });

  it("should normalize 24-hour time", () => {
    expect(normalizeTime("18:45")).toBe("18:45");
  });

  it("should throw error for invalid time", () => {
    expect(() => normalizeTime("abc")).toThrow(
      "Time must be in HH:mm or h:mm AM/PM format",
    );
  });
});


describe("createReminder", () => {
  it("should return 400 if fields missing", async () => {
    const req = { body: {} };
    const res = mockRes();

    await createReminder(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("should create reminder successfully", async () => {
    const userId = new mongoose.Types.ObjectId();

    await WaterMeter.create({
      userId,
      meterName: "Main Meter",
      location: {
        lat: 6.9,
        lon: 79.8,
        locationName: "Colombo",
      },
    });

    const req = {
      body: {
        userId: userId.toString(),
        title: "Water Plants",
        message: "Evening watering",
        time: "6:00 PM",
      },
    };
    const res = mockRes();

    await createReminder(req, res);

    expect(res.status).toHaveBeenCalledWith(201);

    const reminders = await Reminder.find();
    expect(reminders.length).toBe(1);
  });
});
