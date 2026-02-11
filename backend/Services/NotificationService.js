import Reminder from "../models/Reminder.js";
import NotificationLog from "../models/NotificationLog.js";
import WeatherService from "./WeatherService.js";

class NotificationService {
  // ─────────────────────────────────────────────────────────────────────────
  // WEATHER-BASED REMINDERS
  // Called every 30 minutes by the scheduler.
  //
  // KEY FIX: Weather is fetched ONCE before the loop.
  // Previously, weather was fetched inside the loop — 5 reminders = 5 API calls.
  // Now it's 1 API call regardless of how many reminders exist.
  // ─────────────────────────────────────────────────────────────────────────
  async processWeatherReminders() {
    console.log(`\n[Weather Check] ${new Date().toISOString()}`);

    // Step 1: Get all active weather-based reminders
    const reminders = await Reminder.find({
      isActive: true,
      reminderType: "weather_based",
    });

    if (reminders.length === 0) {
      console.log("[Weather Check] No active weather-based reminders.");
      return;
    }

    console.log(
      `[Weather Check] Found ${reminders.length} weather-based reminders`,
    );

    // Step 2: Fetch current weather ONCE — reused for all reminders below
    let weather;
    try {
      weather = await WeatherService.getCurrentWeather(
        process.env.DEFAULT_LOCATION || "London",
      );
      console.log(
        `[Weather Check] Current: ${weather.weather_condition}, ${weather.temperature}°C`,
      );
    } catch (error) {
      console.error(
        `[Weather Check] Could not fetch weather: ${error.message}`,
      );
      return; // Can't check without weather data
    }

    // Step 3: Check each reminder against the fetched weather
    for (const reminder of reminders) {
      await this.checkWeatherReminder(reminder, weather);
    }
  }

  // Checks a single weather reminder against already-fetched weather data
  async checkWeatherReminder(reminder, weather) {
    let shouldTrigger = false;

    switch (reminder.triggerCondition) {
      case "rainy":
        shouldTrigger = weather.weather_condition === "rainy";
        break;
      case "sunny":
        shouldTrigger = weather.weather_condition === "sunny";
        break;
      case "cloudy":
        shouldTrigger = weather.weather_condition === "cloudy";
        break;
      case "high_temperature":
        // Triggers if current temperature is at or above the user's threshold
        if (reminder.temperatureThreshold !== undefined) {
          shouldTrigger = weather.temperature >= reminder.temperatureThreshold;
        }
        break;
      default:
        console.log(
          `[Weather Check] Unknown condition: ${reminder.triggerCondition}`,
        );
        return;
    }

    if (!shouldTrigger) {
      console.log(
        `[Weather Check] "${reminder.title}" — no match (${reminder.triggerCondition} vs ${weather.weather_condition})`,
      );
      return;
    }

    // Prevent the same reminder firing more than once per hour
    if (this.triggeredRecently(reminder)) {
      console.log(
        `[Weather Check] "${reminder.title}" — already triggered within the last hour, skipping`,
      );
      return;
    }

    console.log(`[Weather Check] ✅ TRIGGERED: "${reminder.title}"`);
    await this.sendNotification(reminder, weather.weather_condition);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SCHEDULED REMINDERS
  // Called every minute by the scheduler.
  // Fires reminders whose scheduledTime matches HH:MM right now,
  // and whose repeatDays includes today (or has no repeat days set).
  // ─────────────────────────────────────────────────────────────────────────
  async processScheduledReminders() {
    const now = new Date();
    const currentTime = this.formatTime(now); // "HH:MM"
    const currentDay = this.getDayName(now); // "monday", "tuesday", etc.

    console.log(`[Scheduled Check] ${currentTime} (${currentDay})`);

    const reminders = await Reminder.find({
      isActive: true,
      reminderType: "scheduled",
    });

    for (const reminder of reminders) {
      // Skip if time doesn't match
      if (reminder.scheduledTime !== currentTime) continue;

      // Skip if today is not in the repeat days list (empty list = every day)
      if (
        reminder.repeatDays.length > 0 &&
        !reminder.repeatDays.includes(currentDay)
      ) {
        continue;
      }

      // Prevent duplicate fires if the cron ticks twice in the same minute
      if (this.triggeredRecently(reminder)) {
        console.log(
          `[Scheduled Check] "${reminder.title}" — already triggered recently, skipping`,
        );
        continue;
      }

      console.log(
        `[Scheduled Check] ✅ TRIGGERED: "${reminder.title}" at ${currentTime}`,
      );
      await this.sendNotification(reminder, null);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SEND NOTIFICATION
  // Saves a record to NotificationLog and updates the reminder stats.
  // This is where you would plug in email / SMS / push notifications later.
  // ─────────────────────────────────────────────────────────────────────────
  async sendNotification(reminder, weatherCondition) {
    try {
      // Save to database
      await NotificationLog.create({
        reminderId: reminder._id,
        userId: reminder.userId,
        title: reminder.title,
        message: reminder.message,
        sentAt: new Date(),
        deliveryStatus: "sent",
        weatherConditionAtSend: weatherCondition,
      });

      // Update reminder stats
      reminder.lastTriggeredAt = new Date();
      reminder.triggerCount += 1;
      await reminder.save();

      // ── Plug in real delivery channel here ───────────────────────────────
      // e.g. await sendEmail(reminder.userId, reminder.title, reminder.message);
      // e.g. await sendPushNotification(reminder.userId, reminder.message);
      // ─────────────────────────────────────────────────────────────────────

      console.log(
        `[Notification] Saved — "${reminder.title}" for user ${reminder.userId}`,
      );
    } catch (error) {
      // Log failure but don't throw — one failure shouldn't stop others
      console.error(
        `[Notification] Failed for "${reminder.title}": ${error.message}`,
      );
      await NotificationLog.create({
        reminderId: reminder._id,
        userId: reminder.userId,
        title: reminder.title,
        message: reminder.message,
        sentAt: new Date(),
        deliveryStatus: "failed",
        weatherConditionAtSend: weatherCondition,
      }).catch(() => {});
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // GET NOTIFICATION HISTORY
  // Used by the /notifications/history route.
  // ─────────────────────────────────────────────────────────────────────────
  async getNotificationHistory(userId, limit = 20) {
    return await NotificationLog.find({ userId })
      .sort({ sentAt: -1 })
      .limit(limit)
      .populate("reminderId", "title reminderType triggerCondition");
  }

  // ─────────────────────────────────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────────────────────────────────

  // Returns true if this reminder was triggered within the last hour.
  // Prevents duplicate fires from cron ticks or rapid manual triggers.
  triggeredRecently(reminder) {
    if (!reminder.lastTriggeredAt) return false;
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return reminder.lastTriggeredAt > oneHourAgo;
  }

  // Returns current time as "HH:MM" (24-hour)
  formatTime(date) {
    const h = String(date.getHours()).padStart(2, "0");
    const m = String(date.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  }

  // Returns lowercase day name, e.g. "monday"
  getDayName(date) {
    return date.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
  }
}

export default new NotificationService();
