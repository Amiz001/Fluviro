import weatherService from "../Services/WeatherService.js";
import WeatherCache from "../models/WeatherCache.js";

// Get current weather
export const getCurrentWeather = async (req, res, next) => {
  try {
    const location = req.query.location || process.env.DEFAULT_LOCATION;

    // Check cache first
    const cachedWeather = await WeatherCache.findOne({
      location: location,
      expiresAt: { $gt: new Date() },
    }).sort({ fetchedAt: -1 });

    if (cachedWeather) {
      return res.status(200).json({
        status: "success",
        source: "cache",
        data: {
          location: cachedWeather.location,
          temperature: cachedWeather.temperature,
          humidity: cachedWeather.humidity,
          weather_condition: cachedWeather.weatherCondition,
          rainfall_probability: cachedWeather.rainfallProbability,
          fetched_at: cachedWeather.fetchedAt,
        },
      });
    }

    // Fetch from API if not cached
    const weatherData = await weatherService.getCurrentWeather(location);

    res.status(200).json({
      status: "success",
      source: "api",
      data: weatherData,
    });
  } catch (error) {
    next(error);
  }
};

// Get weather forecast
export const getWeatherForecast = async (req, res, next) => {
  try {
    const location = req.query.location || process.env.DEFAULT_LOCATION;
    const days = parseInt(req.query.days) || 5;

    const forecast = await weatherService.getWeatherForecast(location, days);

    res.status(200).json({
      status: "success",
      data: forecast,
    });
  } catch (error) {
    next(error);
  }
};
