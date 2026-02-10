import express from "express"
import notificationService from "../Services/NotificationService.js"
const router = express.Router();


// Get notification history
router.get("/history", async (req, res, next) => {
  try {
    const userId = req.query.user_id;
    const limit = parseInt(req.query.limit) || 20;

    if (!userId) {
      return res.status(400).json({
        status: "error",
        message: "user_id is required",
      });
    }

    const notifications = await notificationService.getNotificationHistory(
      userId,
      limit,
    );

    res.status(200).json({
      status: "success",
      total_count: notifications.length,
      data: notifications.map((notif) => ({
        notification_id: notif._id,
        reminder_id: notif.reminderId._id,
        title: notif.title,
        message: notif.message,
        sent_at: notif.sentAt,
        delivery_status: notif.deliveryStatus,
        user_action: notif.userAction,
        weather_condition: notif.weatherConditionAtSend,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// // Manually trigger notification check
// router.post("/trigger", async (req, res, next) => {
//   try {
//     await notificationService.processWeatherBasedReminders();

//     res.status(200).json({
//       status: "success",
//       message: "Notification processing triggered successfully",
//     });
//   } catch (error) {
//     next(error);
//   }
// });

export default router;
