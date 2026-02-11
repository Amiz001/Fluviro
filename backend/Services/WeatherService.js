import axios from "axios";
import WeatherCache from "../models/WeatherCache.js";

class WeatherService {
  // Getters instead of constructor — reads env vars lazily after dotenv has loaded
  get apiKey() {
    return process.env.OPENWEATHER_API_KEY;
  }
  get baseUrl() {
    return process.env.OPENWEATHER_BASE_URL;
  }
  get cacheDuration() {
    return parseInt(process.env.WEATHER_CACHE_DURATION) || 600000;
  }

  // Maps OpenWeatherMap condition names to our simplified set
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

  // ─── Get current weather ───────────────────────────────────────────────────
  // Checks cache first. Only calls OpenWeather API on cache miss.
  async getCurrentWeather(location) {
    try {
      // Check cache — use find+sort+limit (findOne+sort has issues in some Mongoose versions)
      const cached = await WeatherCache.find({
        location: location,
        expiresAt: { $gt: new Date() },
        temperature: { $ne: null }, // temperature: null means it's a forecast entry
      })
        .sort({ fetchedAt: -1 })
        .limit(1)
        .then((res) => res[0] || null);

      if (cached) {
        console.log(`[Weather] Cache hit for "${location}"`);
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

      // Cache miss — fetch from OpenWeather API
      console.log(`[Weather] Cache miss — calling API for "${location}"`);
      const response = await axios.get(`${this.baseUrl}/weather`, {
        params: { q: location, appid: this.apiKey, units: "metric" },
      });

      const data = response.data;
      const weatherCondition = this.mapWeatherCondition(data.weather[0].main);
      const temperature = data.main.temp;
      const expiresAt = new Date(Date.now() + this.cacheDuration);

      // Save to cache
      await WeatherCache.create({
        location: location,
        temperature: temperature,
        humidity: data.main.humidity,
        weatherCondition: weatherCondition,
        rainfallProbability: data.clouds?.all || 0,
        forecastData: null,
        fetchedAt: new Date(),
        expiresAt: expiresAt,
      });

      console.log(
        `[Weather] API result: ${weatherCondition}, ${temperature}°C`,
      );

      return {
        location: location,
        temperature: temperature,
        humidity: data.main.humidity,
        weather_condition: weatherCondition,
        rainfall_probability: data.clouds?.all || 0,
        description: data.weather[0].description,
        fetched_at: new Date(),
      };
    } catch (error) {
      throw new Error(`Weather API Error: ${error.message}`);
    }
  }

  // ─── Get weather forecast ──────────────────────────────────────────────────
  async getWeatherForecast(location, days = 5) {
    try {
      // Check cache first
      const cached = await WeatherCache.find({
        location: location,
        expiresAt: { $gt: new Date() },
        forecastData: { $exists: true, $ne: null },
      })
        .sort({ fetchedAt: -1 })
        .limit(1)
        .then((res) => res[0] || null);

      if (cached) {
        console.log(`[Weather] Forecast cache hit for "${location}"`);
        return cached.forecastData;
      }

      // Cache miss — fetch from API
      console.log(`[Weather] Fetching forecast for "${location}"`);
      const response = await axios.get(`${this.baseUrl}/forecast`, {
        params: {
          q: location,
          appid: this.apiKey,
          units: "metric",
          cnt: days * 8, // 8 data points per day (3-hour intervals)
        },
      });

      const dailyForecast = [];
      const processedDates = new Set();

      response.data.list.forEach((item) => {
        const date = item.dt_txt.split(" ")[0];
        if (!processedDates.has(date)) {
          processedDates.add(date);
          dailyForecast.push({
            date: date,
            temperature: item.main.temp,
            weather_condition: this.mapWeatherCondition(item.weather[0].main),
            description: item.weather[0].description,
            rainfall_probability: item.pop * 100,
          });
        }
      });

      const result = {
        location: location,
        forecast: dailyForecast.slice(0, days),
        fetched_at: new Date(),
      };

      // Save to cache
      await WeatherCache.create({
        location: location,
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
      throw new Error(`Weather Forecast API Error: ${error.message}`);
    }
  }
}

export default new WeatherService();
