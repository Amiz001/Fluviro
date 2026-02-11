import Reminder from "../models/Reminder.js";
import NotificationLog from "../models/NotificationLog.js";
import WeatherService from "./WeatherService.js";

class NotificationService {
  /* ===============================
     WEATHER BASED REMINDERS
     Rule: Trigger ONLY if reminderTime is within next 6 hours
     AND weather condition matches forecast
  =============================== */
  async processWeatherReminders() {
    console.log(`\n[Weather Reminder] Checking at ${new Date().toISOString()}`);

    const now = new Date();
    const sixHoursLater = new Date(now.getTime() + 6 * 60 * 60 * 1000);

    // 🚨 FIX: Only get reminders with reminderTime in the next 6 hours
    const reminders = await Reminder.find({
      isActive: true,
      reminderType: "weather_based",
      reminderTime: {
        $gte: now,
        $lte: sixHoursLater,
      },
    });

    if (reminders.length === 0) {
      console.log("[Weather Reminder] No reminders due in next 6 hours");
      return;
    }

    console.log(
      `[Weather Reminder] Found ${reminders.length} reminders in 6h window`,
    );

    for (const reminder of reminders) {
      await this.checkWeatherReminder(reminder);
    }
  }

  async checkWeatherReminder(reminder) {
    try {
      // Get forecast
      const forecast = await WeatherService.getWeatherForecast(
        process.env.DEFAULT_LOCATION || "London",
        1,
      );

      if (!forecast?.forecast?.length) {
        console.log(
          `[Weather Reminder] No forecast data for "${reminder.title}"`,
        );
        return;
      }

      // 🚨 FIX: Find forecast for EXACT reminder time
      const reminderTime = new Date(reminder.reminderTime);

      // Find closest forecast entry to reminder time
      let closestEntry = null;
      let smallestDiff = Infinity;

      forecast.forecast.forEach((entry) => {
        if (entry.dateObj) {
          const diff = Math.abs(entry.dateObj - reminderTime);
          if (diff < smallestDiff) {
            smallestDiff = diff;
            closestEntry = entry;
          }
        }
      });

      if (!closestEntry) {
        console.log(
          `[Weather Reminder] No matching forecast for "${reminder.title}"`,
        );
        return;
      }

      // Check if condition matches
      const matches = this.weatherConditionMatches(reminder, closestEntry);

      if (!matches) {
        console.log(
          `[Weather Reminder] "${reminder.title}" - condition not met ` +
            `(${reminder.triggerCondition} vs ${closestEntry.weather_condition}, ${closestEntry.temperature}°C)`,
        );
        return;
      }

      // Check rate limiting
      if (this.triggeredRecently(reminder)) {
        console.log(
          `[Weather Reminder] "${reminder.title}" - triggered in last hour, skipping`,
        );
        return;
      }

      // ✅ TRIGGER NOTIFICATION
      console.log(`[Weather Reminder] ✅ TRIGGERED: "${reminder.title}"`);

      const message = this.getWeatherMessage(
        reminder.triggerCondition,
        closestEntry,
      );

      await this.sendNotification(
        reminder,
        closestEntry.weather_condition,
        message,
      );
    } catch (error) {
      console.error(`[Weather Reminder] Error: ${error.message}`);
    }
  }

  getWeatherMessage(condition, forecastEntry) {
    switch (condition) {
      case "rainy":
        return "It may rain in the next few hours.";
      case "sunny":
        return "It will be sunny at your reminder time.";
      case "cloudy":
        return "Cloudy conditions expected.";
      case "high_temperature":
        return `Temperature will reach ${forecastEntry.temperature}°C.`;
      default:
        return "Weather condition matches your reminder.";
    }
  }

  weatherConditionMatches(reminder, entry) {
    switch (reminder.triggerCondition) {
      case "rainy":
        return (
          entry.weather_condition === "rainy" || entry.rainfall_probability > 50
        );
      case "sunny":
        return entry.weather_condition === "sunny";
      case "cloudy":
        return entry.weather_condition === "cloudy";
      case "high_temperature":
        return (
          reminder.temperatureThreshold &&
          entry.temperature >= reminder.temperatureThreshold
        );
      default:
        return false;
    }
  }

  /* ===============================
     SCHEDULED REMINDERS
     Rule: 
     - If rain in 12h window → DON'T trigger reminder, DO send rain warning
     - If no rain in 12h window → DO trigger reminder, DON'T send rain warning
  =============================== */
  async processScheduledReminders() {
    console.log(
      `\n[Scheduled Reminder] Checking at ${new Date().toISOString()}`,
    );

    const now = new Date();
    const currentTime = this.formatTime(now);
    const currentDay = this.getDayName(now);

    const reminders = await Reminder.find({
      isActive: true,
      reminderType: "scheduled",
    });

    for (const reminder of reminders) {
      // Check if it's time for this reminder
      if (reminder.scheduledTime !== currentTime) continue;

      // Check repeat days
      if (
        reminder.repeatDays.length > 0 &&
        !reminder.repeatDays.includes(currentDay)
      ) {
        continue;
      }

      // Check rate limiting
      if (this.triggeredRecently(reminder)) {
        console.log(
          `[Scheduled Reminder] "${reminder.title}" - triggered in last hour, skipping`,
        );
        continue;
      }

      // 🚨 FIX: Check rain window and handle accordingly
      await this.handleScheduledReminder(reminder);
    }
  }

  async handleScheduledReminder(reminder) {
    try {
      const forecast = await WeatherService.getWeatherForecast(
        process.env.DEFAULT_LOCATION || "London",
        1,
      );

      if (!forecast?.forecast?.length) {
        console.log(
          `[Scheduled Reminder] No forecast data for "${reminder.title}"`,
        );
        return;
      }

      // Calculate reminder time for today
      const now = new Date();
      const reminderTime = new Date(now);
      const [hours, minutes] = reminder.scheduledTime.split(":").map(Number);
      reminderTime.setHours(hours, minutes, 0, 0);

      // 12-hour window
      const windowStart = new Date(
        reminderTime.getTime() - 12 * 60 * 60 * 1000,
      );
      const windowEnd = new Date(reminderTime.getTime() + 12 * 60 * 60 * 1000);

      // Check for rain in the window
      const hasRainInWindow = forecast.forecast.some((entry) => {
        if (!entry.dateObj) return false;
        return (
          entry.dateObj >= windowStart &&
          entry.dateObj <= windowEnd &&
          (entry.weather_condition === "rainy" ||
            entry.rainfall_probability > 50)
        );
      });

      if (hasRainInWindow) {
        // 🚨 RAIN DETECTED: Do NOT trigger reminder, send rain warning
        console.log(
          `[Scheduled Reminder] ⚠️ Rain detected in 12h window for "${reminder.title}"`,
        );

        // Check if we already sent a rain warning recently
        const lastRainWarning = reminder.lastRainWarningAt;
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

        if (!lastRainWarning || lastRainWarning < oneHourAgo) {
          await this.sendNotification(
            reminder,
            "rainy",
            "It may rain in the next few hours.",
          );

          // Track when we sent the rain warning
          reminder.lastRainWarningAt = new Date();
          await reminder.save();
        }
      } else {
        // ✅ NO RAIN: Trigger the scheduled reminder
        console.log(
          `[Scheduled Reminder] ✅ TRIGGERED: "${reminder.title}" at ${reminder.scheduledTime}`,
        );

        await this.sendNotification(reminder, null, reminder.message);
      }
    } catch (error) {
      console.error(`[Scheduled Reminder] Error: ${error.message}`);
    }
  }

  /* ===============================
     NOTIFICATION HANDLING
     Auto-delete after 24 hours
  =============================== */
  async sendNotification(reminder, weatherCondition, message) {
    try {
      const notification = await NotificationLog.create({
        reminderId: reminder._id,
        userId: reminder.userId,
        title: reminder.title,
        message: message,
        sentAt: new Date(),
        deliveryStatus: "sent",
        weatherConditionAtSend: weatherCondition,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
      });

      // Update reminder stats
      reminder.lastTriggeredAt = new Date();
      reminder.triggerCount = (reminder.triggerCount || 0) + 1;
      await reminder.save();

      console.log(
        `[Notification] ✅ Sent: "${reminder.title}" - ` +
          `Expires: ${notification.expiresAt.toISOString()}`,
      );
    } catch (error) {
      console.error(`[Notification] ❌ Failed: ${error.message}`);

      // Log failure
      await NotificationLog.create({
        reminderId: reminder._id,
        userId: reminder.userId,
        title: reminder.title,
        message: message,
        sentAt: new Date(),
        deliveryStatus: "failed",
        weatherConditionAtSend: weatherCondition,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      }).catch(() => {});
    }
  }

  /* ===============================
     HISTORY & HELPERS
  =============================== */
  async getNotificationHistory(userId, limit = 20) {
    return NotificationLog.find({ userId })
      .sort({ sentAt: -1 })
      .limit(limit)
      .populate("reminderId", "title reminderType triggerCondition");
  }

  triggeredRecently(reminder) {
    if (!reminder.lastTriggeredAt) return false;
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return reminder.lastTriggeredAt > oneHourAgo;
  }

  formatTime(date) {
    return date.toTimeString().slice(0, 5);
  }

  getDayName(date) {
    return date.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
  }
}

export default new NotificationService();
