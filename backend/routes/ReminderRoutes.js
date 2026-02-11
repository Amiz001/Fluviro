import express from "express";
const router = express.Router();
import * as reminderController from "../controllers/reminderController.js";
import { body } from "express-validator";

// // Validation middleware
 const createReminderValidation = [
  body("user_id").notEmpty().withMessage("User ID is required"),
   body("reminder_type")
    .isIn(["weather_based", "scheduled", "custom"])
     .withMessage("Invalid reminder type"),
  body("title").notEmpty().trim().withMessage("Title is required"),
  body("message").notEmpty().withMessage("Message is required"),
];

// Routes
router.post("/", createReminderValidation,reminderController.createReminder);
router.get("/", reminderController.getAllReminders);
router.get("/:id", reminderController.getReminderById);
router.put("/:id", reminderController.updateReminder);
router.delete("/:id", reminderController.deleteReminder);


export default router;
