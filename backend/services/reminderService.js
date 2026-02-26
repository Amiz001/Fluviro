import axios from "axios";
import Reminder from "../models/Reminder.js";
import Notification from "../models/Notification.js";
import WaterMeter from "../models/WaterMeter.js";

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

const getUserLocation = async (userId) => {
  try {
    const meter = await WaterMeter.findOne({ userId }).select("location");

    if (!meter || !meter.location) {
      console.warn(`No water meter location found for user ${userId}`);
      return null;
    }

    return { lat: meter.location.lat, lon: meter.location.lon };
  } catch (error) {
    console.error("Error in getUserLocation:", error.message);
    return null;
  }
};
const getTodayName = () =>
  [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][new Date().getDay()];

const getTodayDateTime = (time) => {
  if (!time || typeof time !== "string") return null;

  const [hour, minute] = time.split(":").map(Number);
  if (isNaN(hour) || isNaN(minute)) return null;

  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setSeconds(0, 0);
  return d;
};

const isTimeToNotify = (scheduledTime, currentTime, toleranceMinutes = 1) => {
  const scheduled = new Date(scheduledTime);
  const current = new Date(currentTime);

  const scheduledTimeOnly = scheduled.getHours() * 60 + scheduled.getMinutes();
  const currentTimeOnly = current.getHours() * 60 + current.getMinutes();

  const diffMinutes = Math.abs(scheduledTimeOnly - currentTimeOnly);
  return diffMinutes <= toleranceMinutes;
};

export const startReminderScheduler = () => {
  setInterval(async () => {
    try {
      
      const now = new Date();
      const todayName = getTodayName();

      const reminders = await Reminder.find({ day: todayName });

      //build todays shedule time as data object
      for (const reminder of reminders) {
        const scheduledDateTime = getTodayDateTime(reminder.scheduledTime);

        if (!scheduledDateTime) continue;
        if (!isTimeToNotify(scheduledDateTime, now, 1)) continue;

        // Check if notification already sent today
        const startToday = new Date();
        startToday.setHours(0, 0, 0, 0);

        const exists = await Notification.findOne({
          reminderId: reminder._id,
          createdAt: { $gte: startToday },
        });

        if (exists) continue;

        // Get User location from usermeter
        const locationData = await getUserLocation(reminder.userId);

        if (!locationData) {
          console.warn(
            `Skipping reminder "${reminder.title}": no water meter location for user ${reminder.userId}.`,
          );
          continue;
        }

        const weather = await checkRain(locationData, scheduledDateTime);

        // Create notification
        await Notification.create({
          userId: reminder.userId,
          reminderId: reminder._id,
          title: reminder.title,
          message: weather.rain
            ? ` It may rain within 12 hours! (${weather.probability}%)`
            : reminder.message,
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
