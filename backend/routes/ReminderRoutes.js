import express from "express";
const router = express.Router();
import  reminderController from "../controllers/reminderController.js";
import {
  createReminderValidation,
  updateReminderValidation,
} from "../middleware/reminderValidation.js";

// Routes
router.post("/", createReminderValidation,reminderController.createReminder);
router.get("/", reminderController.getAllReminders);
router.get("/:id", reminderController.getReminderById);
router.put("/:id", updateReminderValidation,reminderController.updateReminder);
router.delete("/:id", reminderController.deleteReminder);


export default router;
