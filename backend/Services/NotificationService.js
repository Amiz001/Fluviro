import Reminder  from "../models/Reminder.js";
import NotificationLog  from "../models/NotificationLog.js";
import * as WeatherService from "./WeatherService.js";

class NotificationService {
  // Process weather-based reminders
  async processWeatherBasedReminders() {
    try {
      // Get all active weather-based reminders
      const reminders = await Reminder.find({
        isActive: true,
        reminderType: "weather_based",
      });

      console.log(`Found ${reminders.length} active weather-based reminders`);

      for (const reminder of reminders) {
        await this.checkAndTriggerReminder(reminder);
      }
    } catch (error) {
      console.error("Error processing reminders:", error.message);
      throw error;
    }
  }

  // Check individual reminder and trigger if conditions match
  async checkAndTriggerReminder(reminder) {
    try {
      // Get weather data (this will use cache if available)
      const tomorrowForecast = await weatherService.getTomorrowForecast(
        process.env.DEFAULT_LOCATION,
      );

      const shouldTrigger = this.shouldTriggerReminder(
        reminder.triggerCondition,
        tomorrowForecast.weather_condition,
      );

      if (shouldTrigger) {
        await this.sendNotification(reminder, tomorrowForecast);
      }
    } catch (error) {
      console.error(`Error checking reminder ${reminder._id}:`, error.message);
    }
  }

  // Check if reminder should be triggered
  shouldTriggerReminder(triggerCondition, weatherCondition) {
    // Match conditions
    if (triggerCondition === "rainy" && weatherCondition === "rainy") {
      return true;
    }
    if (triggerCondition === "sunny" && weatherCondition === "sunny") {
      return true;
    }
    if (triggerCondition === "cloudy" && weatherCondition === "cloudy") {
      return true;
    }

    return false;
  }

  // Send notification
  async sendNotification(reminder, weatherData) {
    try {
      // Create notification log
      const notification = await NotificationLog.create({
        reminderId: reminder._id,
        userId: reminder.userId,
        title: reminder.title,
        message: reminder.message,
        sentAt: new Date(),
        deliveryStatus: "sent",
        weatherConditionAtSend: weatherData.weather_condition,
      });

      // Update reminder stats
      reminder.lastTriggeredAt = new Date();
      reminder.triggerCount += 1;
      await reminder.save();

      console.log(`✅ Notification sent: ${reminder.title}`);

      return notification;
    } catch (error) {
      console.error("Error sending notification:", error.message);
      throw error;
    }
  }

  // Get notification history for a user
  async getNotificationHistory(userId, limit = 20) {
    return await NotificationLog.find({ userId: userId })
      .sort({ sentAt: -1 })
      .limit(limit)
      .populate("reminderId", "title reminderType");
  }
}

module.exports = new NotificationService();
