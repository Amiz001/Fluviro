import express from "express";
import {
  getNotificationHistory,
  triggerNotifications,
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/history", getNotificationHistory);
router.post("/trigger", triggerNotifications);

export default router;
