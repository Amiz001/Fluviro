import axios from "axios";
import Reminder from "../models/Reminder.js";
import Notification from "../models/Notification.js";

const weatherCache = {};

const fetchForecast = async (city) => {
  const API_KEY = process.env.OPENWEATHER_API_KEY;
  const BASE_URL = process.env.WEATHER_API_BASE_URL;
  const UNITS = process.env.WEATHER_UNITS || "metric";
  const CACHE_DURATION =
    parseInt(process.env.WEATHER_CACHE_DURATION, 10) || 600000;

  const cacheKey = city.toLowerCase();
  
  // Check if forecast data for this city already exists in cache
  const cached = weatherCache[cacheKey];

  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  const res = await axios.get(`${BASE_URL}/forecast`, {
    params: { q: city, units: UNITS, appid: API_KEY },
    timeout: 10000,
  });

  const forecasts = res.data.list;
  weatherCache[cacheKey] = { data: forecasts, timestamp: Date.now() };

  return forecasts;
};

export const willItRain = async (city, scheduledTime) => {
  try {
    const RAIN_THRESHOLD =
      parseInt(process.env.DEFAULT_RAIN_THRESHOLD, 10) || 60;

    const forecasts = await fetchForecast(city);

    const startTime = new Date(scheduledTime);
    const endTime = new Date(
      new Date(scheduledTime).getTime() + 12 * 60 * 60 * 1000,
    );

    let maxRainProb = 0;

    for (const forecast of forecasts) {
      const forecastTime = new Date(forecast.dt * 1000);

      if (forecastTime >= startTime && forecastTime <= endTime) {
        const hasRain = forecast.weather.some(
          (w) => w.main.toLowerCase() === "rain",
        );

        const rainProb = (forecast.pop ?? 0) * 100;
        if (rainProb > maxRainProb) maxRainProb = rainProb;

        if (hasRain || rainProb >= RAIN_THRESHOLD) {
          return { rain: true, probability: rainProb };
        }
      }
    }

    return { rain: false, probability: maxRainProb };
  } catch (error) {
    console.error("Weather API error:", error.message);
    return { rain: false, probability: 0 };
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
  return d;
};

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export const startReminderScheduler = () => {
  setInterval(async () => {
    try {
      const now = new Date();
      const todayName = getTodayName();
      const DEFAULT_CITY = process.env.DEFAULT_CITY || "Colombo";

      const reminders = await Reminder.find({ day: todayName });

      for (const reminder of reminders) {
        const scheduledDateTime = getTodayDateTime(reminder.scheduledTime);

        if (!scheduledDateTime) continue;

        const diff = Math.abs(now - scheduledDateTime);
        if (diff > 180000) continue; 

        const exists = await Notification.findOne({
          reminderId: reminder._id,
          createdAt: { $gte: startOfToday() },
        });

        if (exists) continue;

        const weather = await willItRain(DEFAULT_CITY, scheduledDateTime);

 
        console.log(
          ` Reminder: "${reminder.title}" (${reminder.scheduledTime})`,
        );
        console.log(`   User ID: ${reminder.userId}`);
        console.log(`   Rain Probability: ${weather.probability}%`);
        console.log(`   Rain Alert: ${weather.rain ? "YES" : "NO"}`);

       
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
          createdAt: scheduledDateTime,
        });

        console.log(
          ` Notification saved (type: ${weather.rain ? "rain" : "reminder"})`,
        );
      
      }
    } catch (error) {
      console.error("Scheduler error:", error);
    }
  }, 30000); 
};