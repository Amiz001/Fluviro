import express from "express";
import reminderController from "../controllers/reminderController.js";
import {
  createReminderValidation,
  updateReminderValidation,
} from "../middlewares/reminderValidation.js"

const router = express.Router();

router.post("/", createReminderValidation, reminderController.createReminder);
router.get("/", reminderController.getAllReminders);
router.get("/:id", reminderController.getReminderById);
router.put("/:id", updateReminderValidation, reminderController.updateReminder);
router.delete("/:id", reminderController.deleteReminder);

export default router;
