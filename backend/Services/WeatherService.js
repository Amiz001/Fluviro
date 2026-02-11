import axios from "axios";
import WeatherCache from "../models/WeatherCache.js";

class WeatherService {
  get apiKey() {
    if (!process.env.OPENWEATHER_API_KEY) {
      throw new Error(
        "OPENWEATHER_API_KEY is missing in environment variables",
      );
    }
    return process.env.OPENWEATHER_API_KEY;
  }

  get baseUrl() {
    if (!process.env.OPENWEATHER_BASE_URL) {
      throw new Error(
        "OPENWEATHER_BASE_URL is missing in environment variables",
      );
    }
    return process.env.OPENWEATHER_BASE_URL;
  }

  get cacheDuration() {
    return parseInt(process.env.WEATHER_CACHE_DURATION) || 600000; // 10 min default
  }

  normalizeLocation(location) {
    return location.trim().toLowerCase();
  }

  mapWeatherCondition(openWeatherMain) {
    const map = {
      Clear: "sunny",
      Clouds: "cloudy",
      Rain: "rainy",
      Drizzle: "rainy",
      Thunderstorm: "rainy",
      Snow: "rainy",
      Mist: "cloudy",
      Fog: "cloudy",
      Haze: "cloudy",
    };
    return map[openWeatherMain] || "cloudy";
  }

  async getCurrentWeather(location) {
    try {
      const normalizedLocation = this.normalizeLocation(location);

      // ✅ Better cache query
      const cached = await WeatherCache.findOne({
        location: normalizedLocation,
        expiresAt: { $gt: new Date() },
        temperature: { $ne: null },
      }).sort({ fetchedAt: -1 });

      if (cached) {
        console.log(`[Weather] Cache hit for "${normalizedLocation}"`);
        return {
          location: cached.location,
          temperature: cached.temperature,
          humidity: cached.humidity,
          weather_condition: cached.weatherCondition,
          rainfall_probability: cached.rainfallProbability || 0,
          description: "from cache",
          fetched_at: cached.fetchedAt,
        };
      }

      console.log(
        `[Weather] Cache miss — calling API for "${normalizedLocation}"`,
      );

      const response = await axios.get(`${this.baseUrl}/weather`, {
        params: {
          q: normalizedLocation,
          appid: this.apiKey,
          units: "metric",
        },
        timeout: 5000, // ✅ prevent hanging
      });

      const data = response.data;

      if (!data?.weather?.[0] || !data?.main) {
        throw new Error("Invalid weather data received from API");
      }

      const weatherCondition = this.mapWeatherCondition(data.weather[0].main);

      const temperature = data.main.temp;
      const humidity = data.main.humidity;

      // Better rain probability logic
      const rainfallProbability = data.rain?.["1h"]
        ? Math.min(data.rain["1h"] * 10, 100)
        : 0;

      const expiresAt = new Date(Date.now() + this.cacheDuration);

      await WeatherCache.create({
        location: normalizedLocation,
        temperature,
        humidity,
        weatherCondition,
        rainfallProbability,
        forecastData: null,
        fetchedAt: new Date(),
        expiresAt,
      });

      return {
        location: normalizedLocation,
        temperature,
        humidity,
        weather_condition: weatherCondition,
        rainfall_probability: rainfallProbability,
        description: data.weather[0].description,
        fetched_at: new Date(),
      };
    } catch (error) {
      console.error("Weather API Error:", error.message);
      throw new Error(`Weather API Error: ${error.message}`);
    }
  }

  // In WeatherService.js - FIX the forecast date parsing
async getWeatherForecast(location, days = 5) {
  try {
    const normalizedLocation = this.normalizeLocation(location);

    const cached = await WeatherCache.findOne({
      location: normalizedLocation,
      expiresAt: { $gt: new Date() },
      forecastData: { $ne: null },
    }).sort({ fetchedAt: -1 });

    if (cached) {
      console.log(`[Weather] Forecast cache hit for "${normalizedLocation}"`);
      return cached.forecastData;
    }

    console.log(`[Weather] Fetching forecast for "${normalizedLocation}"`);

    const response = await axios.get(`${this.baseUrl}/forecast`, {
      params: {
        q: normalizedLocation,
        appid: this.apiKey,
        units: "metric",
        cnt: days * 8,
      },
      timeout: 5000,
    });

    // 🚨 CRITICAL FIX: Parse dates correctly
    const forecastIntervals = response.data.list.map((item) => {
      // Create proper Date object from the timestamp
      const forecastDate = new Date(item.dt * 1000);
      
      return {
        datetime: item.dt_txt,
        date: forecastDate.toISOString().split('T')[0],
        time: forecastDate.toTimeString().slice(0, 5),
        timestamp: item.dt * 1000,
        dateObj: forecastDate, // ✅ Add actual Date object for comparison
        temperature: item.main.temp,
        feels_like: item.main.feels_like,
        humidity: item.main.humidity,
        weather_condition: this.mapWeatherCondition(item.weather[0].main),
        description: item.weather[0].description,
        rainfall_probability: Math.round(item.pop * 100), // 0-100%
        wind_speed: item.wind.speed,
        clouds: item.clouds.all,
      };
    });

    const result = {
      location: normalizedLocation,
      forecast: forecastIntervals,
      fetched_at: new Date(),
    };

    await WeatherCache.create({
      location: normalizedLocation,
      temperature: null,
      humidity: null,
      weatherCondition: null,
      rainfallProbability: null,
      forecastData: result,
      fetchedAt: new Date(),
      expiresAt: new Date(Date.now() + this.cacheDuration),
    });

    return result;
  } catch (error) {
    console.error("Weather Forecast Error:", error.message);
    throw new Error(`Weather Forecast API Error: ${error.message}`);
  }
}
}
export default new WeatherService();
