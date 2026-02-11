import weatherService from "../Services/WeatherService.js";
import WeatherCache from "../models/WeatherCache.js";


const fetchWeather = async ({ location, cacheQuery, apiCall }) => {
  const cached = await WeatherCache.find(cacheQuery)
    .sort({ fetchedAt: -1 })
    .limit(1)
    .then((res) => res[0] || null);

  if (cached) return { source: "cache", data: cached };

  const data = await apiCall();
  return { source: "api", data };
};

export const getCurrentWeather = async (req, res, next) => {
  try {
    const location = req.query.location || process.env.DEFAULT_LOCATION;

    const result = await fetchWeather({
      location,
      cacheQuery: {
        location,
        expiresAt: { $gt: new Date() },
        temperature: { $ne: null },
      },
      apiCall: () => weatherService.getCurrentWeather(location),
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
        : result.data;

    res
      .status(200)
      .json({ status: "success", source: result.source, data: responseData });
  } catch (error) {
    next(error);
  }
};

export const getWeatherForecast = async (req, res, next) => {
  try {
    const location = req.query.location || process.env.DEFAULT_LOCATION;
    const days = parseInt(req.query.days) || 5;

    const result = await fetchWeather({
      location,
      cacheQuery: {
        location,
        expiresAt: { $gt: new Date() },
        forecastData: { $exists: true, $ne: null },
      },
      apiCall: () => weatherService.getWeatherForecast(location, days),
    });

    const responseData =
      result.source === "cache" ? result.data.forecastData : result.data;

    res
      .status(200)
      .json({ status: "success", source: result.source, data: responseData });
  } catch (error) {
    next(error);
  }
};
