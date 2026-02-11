import { body } from "express-validator";

// Create reminder validation
export const createReminderValidation = [
  body("user_id").notEmpty().withMessage("User ID is required"),

  body("reminder_type")
    .notEmpty()
    .withMessage("Reminder type is required")
    .isIn(["weather_based", "scheduled", "custom"])
    .withMessage("Invalid reminder type"),

  body("title").notEmpty().withMessage("Title is required").trim(),

  body("message").notEmpty().withMessage("Message is required").trim(),
];

// Update reminder validation
export const updateReminderValidation = [
  body("title")
    .optional()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .trim(),

  body("message")
    .optional()
    .notEmpty()
    .withMessage("Message cannot be empty")
    .trim(),
];
