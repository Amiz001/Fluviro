import cron from "node-cron";
// FIX: Import path is "./Services/..." not "../Services/..."
// Scheduler.js is at the project root, so Services is in the same folder.
import notificationService from "../Services/NotificationService.js";

/**
 * SCHEDULER
 * ─────────
 * Two cron jobs:
 *
 * 1. Every minute  → processScheduledReminders()
 *    Checks if any "scheduled" reminder's time matches right now.
 *    Example: Joe's "Water the plants" reminder set for 08:00 every Monday.
 *
 * 2. Every 30 min  → processWeatherReminders()
 *    Fetches current weather ONCE, then checks all weather-based reminders.
 *    Example: Joe's "Rain Alert" reminder triggers when it's rainy.
 */

export const startScheduler = () => {
  // ── Job 1: Scheduled reminders (every minute) ──────────────────────────────
  cron.schedule("* * * * *", async () => {
    try {
      await notificationService.processScheduledReminders();
    } catch (error) {
      console.error("[Scheduler] Scheduled job error:", error.message);
    }
  });

  // ── Job 2: Weather reminders (every 30 minutes) ────────────────────────────
  cron.schedule("*/30 * * * *", async () => {
    try {
      await notificationService.processWeatherReminders();
    } catch (error) {
      console.error("[Scheduler] Weather job error:", error.message);
    }
  });

  console.log("=".repeat(50));
  console.log("✅ Scheduler started");
  console.log("   Scheduled reminders : every minute");
  console.log("   Weather reminders   : every 30 minutes");
  console.log(
    "   Default location    : " + (process.env.DEFAULT_LOCATION || "London"),
  );
  console.log("=".repeat(50));
};
