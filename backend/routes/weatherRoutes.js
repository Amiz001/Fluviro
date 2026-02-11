import express from "express";
import {
  getCurrentWeather,
  getWeatherForecast,
} from "../controllers/weatherController.js";
import weatherService from "../Services/WeatherService.js";

const router = express.Router();

router.get("/current", getCurrentWeather);
router.get("/forecast", getWeatherForecast);

// Debug route — quick test that the weather API key is working
// Usage: GET /api/weather/debug?location=Colombo,LK
router.get("/debug", async (req, res) => {
  try {
    const location =
      req.query.location || process.env.DEFAULT_LOCATION || "London";
    const weather = await weatherService.getCurrentWeather(location);
    res.json({ success: true, message: "✅ Weather API is working", weather });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "❌ Weather API failed",
        error: error.message,
      });
  }
});

export default router;
