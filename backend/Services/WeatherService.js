import axios  from "axios";
import WeatherCache  from "../models/WeatherCache.js";

class WeatherService {
  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY;
    this.baseUrl = process.env.OPENWEATHER_BASE_URL;
    this.cacheDuration = parseInt(process.env.WEATHER_CACHE_DURATION) || 600000;
  }

  // Map OpenWeatherMap conditions to our simplified conditions
  mapWeatherCondition(openWeatherMain) {
    const conditionMap = {
      Clear: "sunny",
      Clouds: "cloudy",
      Rain: "rainy",
      Drizzle: "rainy",
      Thunderstorm: "rainy",
      Snow: "rainy",
      Mist: "cloudy",
      Fog: "cloudy",
    };

    return conditionMap[openWeatherMain] || "cloudy";
  }

  // Get current weather
  async getCurrentWeather(location) {
    try {
      const response = await axios.get(`${this.baseUrl}/weather`, {
        params: {
          q: location,
          appid: this.apiKey,
          units: "metric",
        },
      });

      const data = response.data;
      const weatherCondition = this.mapWeatherCondition(data.weather[0].main);

      // Save to cache
      const expiresAt = new Date(Date.now() + this.cacheDuration);
      await WeatherCache.create({
        location: location,
        temperature: data.main.temp,
        humidity: data.main.humidity,
        weatherCondition: weatherCondition,
        rainfallProbability: data.clouds?.all || 0,
        forecastData: data,
        fetchedAt: new Date(),
        expiresAt: expiresAt,
      });

      return {
        location: location,
        temperature: data.main.temp,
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

  // Get weather forecast
  async getWeatherForecast(location, days = 5) {
    try {
      const response = await axios.get(`${this.baseUrl}/forecast`, {
        params: {
          q: location,
          appid: this.apiKey,
          units: "metric",
          cnt: days * 8, // 8 forecasts per day (3-hour intervals)
        },
      });

      const forecastList = response.data.list;

      // Group by date
      const dailyForecast = [];
      const processedDates = new Set();

      forecastList.forEach((item) => {
        const date = item.dt_txt.split(" ")[0];

        if (!processedDates.has(date)) {
          processedDates.add(date);
          dailyForecast.push({
            date: date,
            temperature: item.main.temp,
            weather_condition: this.mapWeatherCondition(item.weather[0].main),
            description: item.weather[0].description,
            rainfall_probability: item.pop * 100, // Probability of precipitation
          });
        }
      });

      return {
        location: location,
        forecast: dailyForecast.slice(0, days),
        fetched_at: new Date(),
      };
    } catch (error) {
      throw new Error(`Weather Forecast API Error: ${error.message}`);
    }
  }

  // Get tomorrow's forecast
  async getTomorrowForecast(location) {
    const forecast = await this.getWeatherForecast(location, 2);
    return forecast.forecast[1]; // Tomorrow's forecast
  }
}

module.exports = new WeatherService();
