import notificationService from "../Services/NotificationService.js";

// ─────────────────────────────────────────────
// GET Notification History
// ─────────────────────────────────────────────
export const getNotificationHistory = async (req, res, next) => {
  try {
    const { user_id, limit } = req.query;

    // Validate user_id
    if (!user_id) {
      return res.status(400).json({
        status: "error",
        message: "user_id is required",
      });
    }

    // Validate limit
    const parsedLimit = parseInt(limit, 10);
    const finalLimit = isNaN(parsedLimit) ? 20 : parsedLimit;

    const notifications = await notificationService.getNotificationHistory(
      user_id,
      finalLimit,
    );

    return res.status(200).json({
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
        created_at: n.createdAt,
        updated_at: n.updatedAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// POST Trigger Notifications
// ─────────────────────────────────────────────
export const triggerNotifications = async (req, res, next) => {
  try {
    const { type } = req.query;

    const actions = {
      weather: notificationService.processWeatherReminders,
      scheduled: notificationService.processScheduledReminders,
    };

    // If invalid type provided
    if (type && !actions[type]) {
      return res.status(400).json({
        status: "error",
        message: "Invalid type. Allowed values: weather, scheduled",
      });
    }

    // Run specific type
    if (type) {
      await actions[type]();
    } else {
      // Run both
      await notificationService.processWeatherReminders();
      await notificationService.processScheduledReminders();
    }

    return res.status(200).json({
      status: "success",
      message: `Triggered: ${type || "weather + scheduled"}`,
    });
  } catch (error) {
    next(error);
  }
};
