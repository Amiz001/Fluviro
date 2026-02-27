import mongoose from "mongoose";
import {
  getAllNotifications,
  getNotificationById,
  getUserNotifications,
} from "../controllers/NotificationController.js";
import Notification from "../models/Notification.js";


jest.mock("../models/Notification.js");


const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("Notification Controller Tests", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });


  describe("getAllNotifications", () => {
    it("should return all notifications sorted by createdAt", async () => {
      const mockData = [
        { _id: "1", message: "Test 1" },
        { _id: "2", message: "Test 2" },
      ];

      Notification.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue(mockData),
      });

      const req = {};
      const res = mockResponse();

      await getAllNotifications(req, res);

      expect(Notification.find).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        count: 2,
        data: mockData,
      });
    });

    it("should handle database error", async () => {
      Notification.find.mockImplementation(() => {
        throw new Error("DB error");
      });

      const req = {};
      const res = mockResponse();

      await getAllNotifications(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        status: "error",
        message: "Internal server error",
      });
    });
  });

  
  describe("getNotificationById", () => {
    it("should return 400 for invalid ID", async () => {
      const req = { params: { id: "invalid-id" } };
      const res = mockResponse();

      await getNotificationById(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        status: "error",
        message: "Invalid notification ID",
      });
    });

    it("should return 404 if notification not found", async () => {
      const id = new mongoose.Types.ObjectId().toString();
      Notification.findById.mockResolvedValue(null);

      const req = { params: { id } };
      const res = mockResponse();

      await getNotificationById(req, res);

      expect(Notification.findById).toHaveBeenCalledWith(id);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        status: "error",
        message: "Notification not found",
      });
    });

    it("should return notification if found", async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const mockNotification = { _id: id, message: "Hello" };

      Notification.findById.mockResolvedValue(mockNotification);

      const req = { params: { id } };
      const res = mockResponse();

      await getNotificationById(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        data: mockNotification,
      });
    });
  });


  describe("getUserNotifications", () => {
    it("should return 400 for invalid userId", async () => {
      const req = { params: { userId: "invalid" } };
      const res = mockResponse();

      await getUserNotifications(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        status: "error",
        message: "Invalid or missing user ID",
      });
    });

    it("should return user notifications", async () => {
      const userId = new mongoose.Types.ObjectId().toString();
      const mockData = [{ message: "N1" }, { message: "N2" }];

      Notification.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue(mockData),
      });

      const req = { params: { userId } };
      const res = mockResponse();

      await getUserNotifications(req, res);

      expect(Notification.find).toHaveBeenCalledWith({ userId });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        count: 2,
        data: mockData,
      });
    });
  });
});
