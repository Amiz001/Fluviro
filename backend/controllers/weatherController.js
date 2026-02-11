import weatherService from "../Services/WeatherService.js";
import WeatherCache from "../models/WeatherCache.js";

// ─────────────────────────────────────────────
// Helper function to fetch weather (with cache)
// ─────────────────────────────────────────────
const fetchWeather = async ({ location, cacheQuery, apiCall, cacheType }) => {
  // 1️⃣ Check cache
  const cached = await WeatherCache.findOne(cacheQuery).sort({
    fetchedAt: -1,
  });

  if (cached) {
    return { source: "cache", data: cached };
  }

  // 2️⃣ Call external API
  const apiData = await apiCall();

  // 3️⃣ Save to cache (expires in 1 hour)
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  const cachePayload = {
    location,
    expiresAt,
  };

  if (cacheType === "current") {
    cachePayload.temperature = apiData.temperature;
    cachePayload.humidity = apiData.humidity;
    cachePayload.weatherCondition = apiData.weather_condition;
    cachePayload.rainfallProbability = apiData.rainfall_probability;
  }

  if (cacheType === "forecast") {
    cachePayload.forecastData = apiData;
  }

  const savedCache = await WeatherCache.create(cachePayload);

  return { source: "api", data: savedCache };
};

// ─────────────────────────────────────────────
// Get Current Weather
// ─────────────────────────────────────────────
export const getCurrentWeather = async (req, res, next) => {
  try {
    const location =
      req.query.location || process.env.DEFAULT_LOCATION || "London";

    if (!location) {
      return res.status(400).json({
        status: "error",
        message: "Location is required",
      });
    }

    const result = await fetchWeather({
      location,
      cacheQuery: {
        location,
        expiresAt: { $gt: new Date() },
        temperature: { $ne: null },
      },
      apiCall: () => weatherService.getCurrentWeather(location),
      cacheType: "current",
    });

    const responseData =
      result.source === "cache"
        ? {
            location: result.data.location,
            temperature: result.data.temperature,
            humidity: result.data.humidity,
            weather_condition: result.data.weatherCondition,
            rainfall_probability: result.data.rainfallProbability,
            fetched_at: result.data.fetchedAt,
          }
        : {
            location: result.data.location,
            temperature: result.data.temperature,
            humidity: result.data.humidity,
            weather_condition: result.data.weatherCondition,
            rainfall_probability: result.data.rainfallProbability,
            fetched_at: result.data.fetchedAt,
          };

    res.status(200).json({
      status: "success",
      source: result.source,
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// Get Weather Forecast
// ─────────────────────────────────────────────
export const getWeatherForecast = async (req, res, next) => {
  try {
    const location =
      req.query.location || process.env.DEFAULT_LOCATION || "London";

    const days = parseInt(req.query.days, 10) || 5;

    const result = await fetchWeather({
      location,
      cacheQuery: {
        location,
        expiresAt: { $gt: new Date() },
        forecastData: { $exists: true, $ne: null },
      },
      apiCall: () => weatherService.getWeatherForecast(location, days),
      cacheType: "forecast",
    });

    const responseData =
      result.source === "cache"
        ? result.data.forecastData
        : result.data.forecastData || result.data;

    res.status(200).json({
      status: "success",
      source: result.source,
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// Debug Route
// ─────────────────────────────────────────────
export const debugWeatherAPI = async (req, res) => {
  try {
    const location =
      req.query.location || process.env.DEFAULT_LOCATION || "London";

    const weather = await weatherService.getCurrentWeather(location);

    res.json({
      success: true,
      message: "✅ Weather API is working",
      weather,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "❌ Weather API failed",
      error: error.message,
    });
  }
};
