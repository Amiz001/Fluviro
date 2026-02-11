import weatherService from "../Services/WeatherService.js";
import WeatherCache from "../models/WeatherCache.js";

export const getCurrentWeather = async (req, res, next) => {
  try {
    const location = req.query.location || process.env.DEFAULT_LOCATION;

    const cached = await WeatherCache.find({
      location: location,
      expiresAt: { $gt: new Date() },
      temperature: { $ne: null },
    })
      .sort({ fetchedAt: -1 })
      .limit(1)
      .then((res) => res[0] || null);

    if (cached) {
      return res.status(200).json({
        status: "success",
        source: "cache",
        data: {
          location: cached.location,
          temperature: cached.temperature,
          humidity: cached.humidity,
          weather_condition: cached.weatherCondition,
          rainfall_probability: cached.rainfallProbability,
          fetched_at: cached.fetchedAt,
        },
      });
    }

    const weatherData = await weatherService.getCurrentWeather(location);
    res
      .status(200)
      .json({ status: "success", source: "api", data: weatherData });
  } catch (error) {
    next(error);
  }
};

export const getWeatherForecast = async (req, res, next) => {
  try {
    const location = req.query.location || process.env.DEFAULT_LOCATION;
    const days = parseInt(req.query.days) || 5;

    const cached = await WeatherCache.find({
      location: location,
      expiresAt: { $gt: new Date() },
      forecastData: { $exists: true, $ne: null },
    })
      .sort({ fetchedAt: -1 })
      .limit(1)
      .then((res) => res[0] || null);

    if (cached) {
      return res
        .status(200)
        .json({
          status: "success",
          source: "cache",
          data: cached.forecastData,
        });
    }

    const forecast = await weatherService.getWeatherForecast(location, days);
    res.status(200).json({ status: "success", source: "api", data: forecast });
  } catch (error) {
    next(error);
  }
};
