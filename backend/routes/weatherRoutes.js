import express  from "express";
const router = express.Router();
import weatherController from "../controllers/weatherController.js";

router.get("/current", weatherController.getCurrentWeather);
router.get("/forecast", weatherController.getWeatherForecast);

export default router;
