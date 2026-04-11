import axios from "axios";
import { DateTime } from "luxon";
import Reminder from "../models/Reminder.js";
import Notification from "../models/Notification.js";
import WaterMeter from "../models/WaterMeter.js";
import User from "../models/User.js";
import { sendMail } from "./Email.js";
import * as notificationService from "./NotificationService.js";

const TIMEZONE = "Asia/Colombo";

// Normalize different input types into a single boolean flag.
const isEnabledFlag = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return ["true", "1", "yes", "on"].includes(normalized);
  }
  return false;
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

const buildReminderEmailTemplate = ({
  userName,
  reminderTitle,
  scheduledLabel,
  reminderMessage,
  locationLabel,
  meterName,
  isRainAlert,
}) => {
  const safeName = escapeHtml(userName);
  const safeTitle = escapeHtml(reminderTitle);
  const safeTime = escapeHtml(scheduledLabel);
  const safeMessage = escapeHtml(reminderMessage);
  const safeLocation = escapeHtml(locationLabel);
  const safeMeter = escapeHtml(meterName || "Not specified");

  return `
    <div style="margin:0;padding:24px;background:#F1F2FC;font-family:Arial,sans-serif;color:#1C1C1C;">
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #E6FAFF;border-radius:12px;overflow:hidden;">
        <tr>
          <td style="background:#00377F;padding:20px 24px 16px;">
            <div style="font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#E6FAFF;opacity:0.9;">Reminder email</div>
            <div style="margin-top:6px;font-size:24px;line-height:1.25;font-weight:700;color:#FFFFFF;">Water Reminder</div>
          </td>
        </tr>
        <tr>
          <td style="height:4px;background:#2695EB;font-size:0;line-height:0;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:22px 24px 8px;">
            <p style="margin:0 0 12px;font-size:14px;color:#1C1C1C;">Hello ${safeName},</p>
            <p style="margin:0 0 14px;font-size:14px;color:#1C1C1C;line-height:1.6;">Your scheduled reminder is due now.${isRainAlert ? " Rain is expected soon, so please plan ahead." : ""}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:0 24px 12px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #E6FAFF;border-radius:10px;overflow:hidden;">
              <tr>
                <td style="background:#F1F2FC;padding:10px 14px;font-size:11px;color:#2695EB;text-transform:uppercase;letter-spacing:0.8px;font-weight:700;">Reminder Summary</td>
              </tr>
              <tr>
                <td style="padding:14px;background:#FFFFFF;">
                  <p style="margin:0 0 8px;font-size:14px;"><strong>Title:</strong> ${safeTitle}</p>
                  <p style="margin:0 0 8px;font-size:14px;"><strong>Scheduled Time:</strong> ${safeTime}</p>
                  <p style="margin:0 0 8px;font-size:14px;"><strong>Meter:</strong> ${safeMeter}</p>
                  <p style="margin:0 0 8px;font-size:14px;"><strong>Location:</strong> ${safeLocation}</p>
                  <p style="margin:0;font-size:14px;line-height:1.6;"><strong>Message:</strong> ${safeMessage}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:6px 24px 24px;">
            <div style="background:#00377F;border-radius:8px;padding:10px 14px;color:#FFFFFF;font-size:13px;">
              Keep conserving water with Fluviro.
            </div>
          </td>
        </tr>
        <tr>
          <td style="background:#F1F2FC;padding:12px 24px;font-size:11px;color:#1C1C1C;opacity:0.7;">
            This is a system-generated reminder email.
          </td>
        </tr>
      </table>
    </div>
  `;
};

// Fetch 5-day/3-hour forecast data for a location.
const fetchForecast = async (location) => {
  const API_KEY = process.env.OPENWEATHER_API_KEY;
  const BASE_URL = process.env.WEATHER_API_BASE_URL;
  const UNITS = process.env.WEATHER_UNITS || "metric";
  const params =
    typeof location === "string"
      ? { q: location, units: UNITS, appid: API_KEY }
      : { lat: location.lat, lon: location.lon, units: UNITS, appid: API_KEY };

  const res = await axios.get(`${BASE_URL}/forecast`, {
    params,
    timeout: 10000,
  });

  return res.data.list;
};

// Fetch current weather snapshot for a location.
const fetchCurrentWeather = async (location) => {
  const API_KEY = process.env.OPENWEATHER_API_KEY;
  const BASE_URL = process.env.WEATHER_API_BASE_URL;
  const UNITS = process.env.WEATHER_UNITS || "metric";
  const params =
    typeof location === "string"
      ? { q: location, units: UNITS, appid: API_KEY }
      : { lat: location.lat, lon: location.lon, units: UNITS, appid: API_KEY };

  const res = await axios.get(`${BASE_URL}/weather`, {
    params,
    timeout: 10000,
  });

  return res.data;
};

// Resolve latest saved meter location for a user.
const resolveReminderLocation = async (userId) => {
  const meter = await WaterMeter.findOne({ userId }).sort({ _id: -1 }).lean();

  if (meter?.location?.lat != null && meter?.location?.lon != null) {
    return {
      lat: meter.location.lat,
      lon: meter.location.lon,
      locationName: meter.location.locationName || null,
      meterName: meter.meterName || null,
    };
  }

  return null;
};

// Return current weather payload used by the frontend card.
export const getCurrentWeatherForUser = async (userId) => {
  const resolved = await resolveReminderLocation(userId);

  if (!resolved) {
    return {
      hasLocation: false,
      message: "No location found for this user.",
    };
  }

  try {
    const weather = await fetchCurrentWeather({
      lat: resolved.lat,
      lon: resolved.lon,
    });

    return {
      hasLocation: true,
      isLive: true,
      location: {
        name: resolved.locationName,
        meterName: resolved.meterName,
        lat: resolved.lat,
        lon: resolved.lon,
        city: weather?.name || null,
        country: weather?.sys?.country || null,
      },
      weather: {
        tempC:
          typeof weather?.main?.temp === "number"
            ? Math.round(weather.main.temp)
            : null,
        feelsLike:
          typeof weather?.main?.feels_like === "number"
            ? Math.round(weather.main.feels_like)
            : null,
        condition: weather?.weather?.[0]?.main || null,
        description: weather?.weather?.[0]?.description || null,
      },
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Current weather API error:", error.message);

    return {
      hasLocation: true,
      isLive: false,
      location: {
        name: resolved.locationName,
        meterName: resolved.meterName,
        lat: resolved.lat,
        lon: resolved.lon,
        city: null,
        country: null,
      },
      weather: {
        tempC: null,
        feelsLike: null,
        condition: null,
        description: null,
      },
      updatedAt: new Date().toISOString(),
    };
  }
};

// Check if rain is expected around the reminder time window.
export const checkRain = async (location, scheduledTime) => {
  try {
    const RAIN_THRESHOLD =
      parseInt(process.env.DEFAULT_RAIN_THRESHOLD, 10) || 60;

    const forecasts = await fetchForecast(location);

    const startTime = new Date(scheduledTime);
    const endTime = new Date(startTime.getTime() + 12 * 60 * 60 * 1000);

    for (const forecast of forecasts) {
      const forecastTime = new Date(forecast.dt * 1000);

      if (forecastTime >= startTime && forecastTime <= endTime) {
        const hasRain = forecast.weather.some(
          (w) => w.main.toLowerCase() === "rain",
        );

        const rainProb = (forecast.pop ?? 0) * 100;

        if (hasRain || rainProb >= RAIN_THRESHOLD) {
          return { rain: true, probability: rainProb };
        }
      }
    }

    return { rain: false, probability: 0 };
  } catch (error) {
    console.error("Weather API error:", error.message);
    return { rain: false, probability: 0 };
  }
};

const getTodayName = () => DateTime.now().setZone(TIMEZONE).toFormat("EEEE");
const getTodayDate = () =>
  DateTime.now().setZone(TIMEZONE).toFormat("yyyy-MM-dd");

// Build an exact JS Date from reminder time and optional reminder date.
const getScheduledDateTime = (time, dateText = null) => {
  if (!time || typeof time !== "string") return null;

  let parsed = DateTime.fromFormat(time, "HH:mm", { zone: TIMEZONE });
  if (!parsed.isValid) {
    parsed = DateTime.fromFormat(time.trim(), "h:mm a", { zone: TIMEZONE });
  }
  if (!parsed.isValid) return null;

  const base = dateText
    ? DateTime.fromFormat(dateText, "yyyy-MM-dd", { zone: TIMEZONE })
    : DateTime.now().setZone(TIMEZONE);

  if (!base.isValid) return null;

  return base
    .set({
      hour: parsed.hour,
      minute: parsed.minute,
      second: 0,
      millisecond: 0,
    })
    .toJSDate();
};

// Decide whether a reminder should trigger at the current moment.
const isTimeToNotify = (
  reminder,
  scheduledTime,
  currentTime,
  toleranceMinutes = 1,
) => {
  const scheduled = DateTime.fromJSDate(scheduledTime).setZone(TIMEZONE);
  const current = DateTime.fromJSDate(currentTime).setZone(TIMEZONE);

  // For date-based reminders, send once as soon as schedule time has passed.
  if (reminder?.date) {
    return current >= scheduled;
  }

  const scheduledTimeOnly = scheduled.hour * 60 + scheduled.minute;
  const currentTimeOnly = current.hour * 60 + current.minute;
  const diffMinutes = Math.abs(scheduledTimeOnly - currentTimeOnly);
  return diffMinutes <= toleranceMinutes;
};

// Run every minute, generate in-app notifications, and optionally send email.
export const startReminderScheduler = () => {
  setInterval(async () => {
    try {
      const now = DateTime.now().setZone(TIMEZONE).toJSDate();
      const todayName = getTodayName();
      const todayDate = getTodayDate();

      // Current schema uses date/time. Keep legacy support for older records.
      const reminders = await Reminder.find({
        $or: [{ date: todayDate }, { day: todayName }],
      });

      // Process each matching reminder for the current day.
      for (const reminder of reminders) {
        const reminderTime = reminder.time || reminder.scheduledTime;
        const reminderMessage =
          reminder.notes || reminder.message || reminder.title;
        const scheduledDateTime = getScheduledDateTime(
          reminderTime,
          reminder.date || null,
        );

        if (!scheduledDateTime) continue;
        if (!isTimeToNotify(reminder, scheduledDateTime, now, 1)) continue;

        const startToday = DateTime.now()
          .setZone(TIMEZONE)
          .startOf("day")
          .toJSDate();

        const exists = await Notification.findOne({
          reminderId: reminder._id,
          createdAt: { $gte: startToday },
        });

        if (exists) continue;

        // Use reminder location first; fallback to latest meter location.
        let { lat, lon, locationName } = reminder.location || {};
        let meterName = reminder.meterName || null;

        if (lat == null || lon == null) {
          const meter = await WaterMeter.findOne({
            userId: reminder.userId,
          }).sort({ _id: -1 });
          if (meter?.location?.lat != null && meter?.location?.lon != null) {
            lat = meter.location.lat;
            lon = meter.location.lon;
            locationName = meter.location.locationName || null;
            meterName = meter.meterName || meterName;
          }
        }

        if (lat == null || lon == null) {
          console.warn(
            `Skipping reminder "${reminder.title}": no location embedded.`,
          );
          continue;
        }

        const weather = await checkRain({ lat, lon }, scheduledDateTime);

        const locationLabel = locationName || `${lat}, ${lon}`;

        // Create in-app notification record.
        await notificationService.createNotification({
          userId: reminder.userId,
          reminderId: reminder._id,
          title: reminder.title,
          message: weather.rain
            ? `Rain expected within 12 hours! (${weather.probability}%)`
            : `${reminderMessage}`,
          type: weather.rain ? "rain" : "reminder",
          scheduledTime: reminderTime,
          day: todayName,
          createdAt: now,
        });

        // Send email only when the reminder email flag is enabled.
        if (isEnabledFlag(reminder.notifyEmail)) {
          try {
            const user = await User.findById(reminder.userId)
              .select("email fname")
              .lean();

            if (user?.email) {
              const userName = user.fname || "User";
              const emailSubject = `Water Reminder: ${reminder.title}`;
              const scheduledLabel = DateTime.fromJSDate(scheduledDateTime)
                .setZone(TIMEZONE)
                .toFormat("dd LLL yyyy, hh:mm a");
              const finalMessage = weather.rain
                ? `Rain expected within 12 hours (${weather.probability}%).`
                : reminderMessage;
              const emailBody = buildReminderEmailTemplate({
                userName,
                reminderTitle: reminder.title,
                scheduledLabel,
                reminderMessage: finalMessage,
                locationLabel,
                meterName,
                isRainAlert: weather.rain,
              });

              await sendMail(user.email, emailSubject, emailBody);
            } else {
              console.warn(
                `Email notification skipped: no email found for user ${reminder.userId}`,
              );
            }
          } catch (mailError) {
            console.error(
              `Email send failed for reminder ${reminder._id}:`,
              mailError.message,
            );
          }
        }
      }
    } catch (error) {
      if (error?.code === 11000) {
        console.warn("Scheduler skipped duplicate notification record");
      } else {
        console.error("Scheduler error:", error);
      }
    }
  }, 60000);
};
