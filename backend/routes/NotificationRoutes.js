import express from "express";
import {
  createNotification,
  getAllNotifications,
  getNotificationById,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../controllers/NotificationController.js";

const router = express.Router();

router.post("/", createNotification);
router.get("/", getAllNotifications);
router.get("/user/:userId", getUserNotifications);
router.get("/unread-count/:userId", getUnreadCount);
router.patch("/read/:id/:userId", markAsRead);
router.patch("/read-all/:userId", markAllAsRead);

router.delete("/:id/:userId", deleteNotification);
router.delete("/:userId", deleteAllNotifications);
router.get("/:id", getNotificationById);

export default router;
