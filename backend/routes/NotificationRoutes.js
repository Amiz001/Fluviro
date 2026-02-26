import express from "express";
import {
  getAllNotifications,
  getNotificationById,
  getUserNotifications,
} from "../controllers/NotificationController.js";

const router = express.Router();
router.get("/", getAllNotifications);
router.get("/:id", getNotificationById);
router.get("/user/:userId", getUserNotifications);

export default router;
