import express from "express";
const router = express.Router();
import {
  getCurrentWeather,
  getWeatherForecast,
} from "../controllers/weatherController.js";

router.get("/current", getCurrentWeather);
router.get("/forecast", getWeatherForecast);

export default router;
