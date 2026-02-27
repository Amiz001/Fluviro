import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import UsageLimit from "../models/UsageLimit.js";
import { addLimit, updateLimit } from "../controllers/UsageLimitController.js";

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
  await UsageLimit.deleteMany();
});

describe("UsageLimit Controller", () => {
  let req, res;
  let userId;
  let meterId;

  beforeEach(() => {
    userId = new mongoose.Types.ObjectId();
    meterId = new mongoose.Types.ObjectId();

    req = { params: {}, body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe("addLimit", () => {
    test("should add new limit successfully", async () => {
      req.params.id = userId.toString();
      req.body = { meterId: meterId.toString(), limit: 100 };

      await addLimit(req, res);

      const limitInDb = await UsageLimit.findOne({ userId, meterId });

      expect(limitInDb).not.toBeNull();
      expect(limitInDb.limit).toBe(100);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: "New limit set successfully" });
    });

    test("should return 400 if limit already exists", async () => {
      await UsageLimit.create({ userId, meterId, limit: 100 });

      req.params.id = userId.toString();
      req.body = { meterId: meterId.toString(), limit: 150 };

      await addLimit(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Limit for this meter is already set" });
    });
  });

  describe("updateLimit", () => {
    test("should return 404 if usage limit not found", async () => {
      req.params.id = userId.toString();
      req.body = { meterId: meterId.toString(), limit: 200 };

      await updateLimit(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Usage limit not found" });
    });

    test("should update limit successfully", async () => {
      await UsageLimit.create({ userId, meterId, limit: 100 });

      req.params.id = userId.toString();
      req.body = { meterId: meterId.toString(), limit: 200 };

      await updateLimit(req, res);

      const updated = await UsageLimit.findOne({ userId, meterId });

      expect(updated.limit).toBe(200);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Usage limit updated successfully",
        data: expect.objectContaining({ limit: 200 }),
      });
    });
  });
});