import axios from "axios";
import { DateTime } from "luxon";
import Reminder from "../models/Reminder.js";
import Notification from "../models/Notification.js";
import WaterMeter from "../models/WaterMeter.js";

const TIMEZONE = "Asia/Colombo";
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

// const getUserLocation = async (userId) => {
//   try {
//     const meter = await WaterMeter.findOne({ userId }).select("location");

//     if (!meter || !meter.location) {
//       console.warn(`No water meter location found for user ${userId}`);
//       return null;
//     }

//     return { lat: meter.location.lat, lon: meter.location.lon };
//   } catch (error) {
//     console.error("Error in getUserLocation:", error.message);
//     return null;
//   }
// };
const getTodayName = () => DateTime.now().setZone(TIMEZONE).toFormat("EEEE");

const getTodayDateTime = (time) => {
  if (!time || typeof time !== "string") return null;

  const parsed = DateTime.fromFormat(time, "HH:mm", { zone: TIMEZONE });
  if (!parsed.isValid) return null;

  const now = DateTime.now().setZone(TIMEZONE);
  return now
    .set({
      hour: parsed.hour,
      minute: parsed.minute,
      second: 0,
      millisecond: 0,
    })
    .toJSDate();
};

const isTimeToNotify = (scheduledTime, currentTime, toleranceMinutes = 1) => {
  const scheduled = DateTime.fromJSDate(scheduledTime).setZone(TIMEZONE);
  const current = DateTime.fromJSDate(currentTime).setZone(TIMEZONE);

  const scheduledTimeOnly = scheduled.hour * 60 + scheduled.minute;
  const currentTimeOnly = current.hour * 60 + current.minute;

  const diffMinutes = Math.abs(scheduledTimeOnly - currentTimeOnly);
  return diffMinutes <= toleranceMinutes;
};

export const startReminderScheduler = () => {
  setInterval(async () => {
    try {
      const now = DateTime.now().setZone(TIMEZONE).toJSDate();
      const todayName = getTodayName();

      const reminders = await Reminder.find({ day: todayName });

      
      for (const reminder of reminders) {
        const scheduledDateTime = getTodayDateTime(reminder.scheduledTime);

        if (!scheduledDateTime) continue;
        if (!isTimeToNotify(scheduledDateTime, now, 1)) continue;

      
        const startToday = new Date();
        startToday.setHours(0, 0, 0, 0);

        const exists = await Notification.findOne({
          reminderId: reminder._id,
          createdAt: { $gte: startToday },
        });

        if (exists) continue;


        const { lat, lon, locationName } = reminder.location || {};

        if (lat == null || lon == null) {
          console.warn(
            `Skipping reminder "${reminder.title}": no location embedded.`,
          );
          continue;
        }

        const weather = await checkRain({ lat, lon }, scheduledDateTime);

        const locationLabel = locationName || `${lat}, ${lon}`;
        const prefix = reminder.meterName
          ? `[${reminder.meterName} — ${locationLabel}]`
          : `[${locationLabel}]`;

        await Notification.create({
          userId: reminder.userId,
          reminderId: reminder._id,
          title: reminder.title,
          message: weather.rain
            ? `${prefix} Rain expected within 12 hours! (${weather.probability}%)`
            : `${prefix} ${reminder.message}`,
          type: weather.rain ? "rain" : "reminder",
          scheduledTime: reminder.scheduledTime,
          day: reminder.day,
          createdAt: now,
        });
      }
    } catch (error) {
      console.error("Scheduler error:", error);
    }
  }, 60000);
};
