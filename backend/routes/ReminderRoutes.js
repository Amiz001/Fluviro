import express from "express";
import {
  createReminder,
  getAllReminders,
  getCurrentWeather,
  getReminderById,
  updateReminder,
  deleteReminder,
} from "../controllers/ReminderController.js";

const router = express.Router();

router.post("/", createReminder);
router.get("/", getAllReminders);
router.get("/weather/current", getCurrentWeather);
router.get("/:id", getReminderById);
router.put("/:id", updateReminder);
router.delete("/:id", deleteReminder);
export default router;
