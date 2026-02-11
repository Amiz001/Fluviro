import express from "express";
import notificationService from "../Services/NotificationService.js";

const router = express.Router();

// ─── Get Notification History ──────────────────────────────────────────────────
// GET /api/notifications/history?user_id=...&limit=20
router.get("/history", async (req, res, next) => {
  try {
    const { user_id, limit } = req.query;

    if (!user_id) {
      return res
        .status(400)
        .json({ status: "error", message: "user_id is required" });
    }

    const notifications = await notificationService.getNotificationHistory(
      user_id,
      parseInt(limit) || 20,
    );

    res.status(200).json({
      status: "success",
      total_count: notifications.length,
      data: notifications.map((n) => ({
        notification_id: n._id,
        reminder_id: n.reminderId?._id || n.reminderId,
        title: n.title,
        message: n.message,
        sent_at: n.sentAt,
        delivery_status: n.deliveryStatus,
        weather_condition: n.weatherConditionAtSend,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// ─── Manual Trigger (for testing) ─────────────────────────────────────────────
// POST /api/notifications/trigger?type=weather
// POST /api/notifications/trigger?type=scheduled
// POST /api/notifications/trigger          ← runs both
//
// FIX: Previously calling without ?type ran processAllReminders() AND
// processScheduledReminders() — scheduled reminders were processed twice.
// Now each type runs exactly once.
router.post("/trigger", async (req, res, next) => {
  try {
    const { type } = req.query;

    if (type === "weather") {
      await notificationService.processWeatherReminders();
    } else if (type === "scheduled") {
      await notificationService.processScheduledReminders();
    } else {
      // No type specified — run both, but each only once
      await notificationService.processWeatherReminders();
      await notificationService.processScheduledReminders();
    }

    res.status(200).json({
      status: "success",
      message: `Triggered: ${type || "weather + scheduled"}`,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
