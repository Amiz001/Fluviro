import express from "express";
import {
  getCurrentWeather,
  getWeatherForecast,
  debugWeatherAPI,
} from "../controllers/weatherController.js";

const router = express.Router();


router.get("/current", getCurrentWeather);
router.get("/forecast", getWeatherForecast);
router.get("/debug", debugWeatherAPI);

export default router;
