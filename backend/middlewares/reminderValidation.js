import { body } from "express-validator";

// Create reminder validation
export const createReminderValidation = [
  body("user_id")
    .notEmpty()
    .withMessage("User ID is required")
    .isMongoId()
    .withMessage("Invalid User ID format"),

  body("reminder_type")
    .isIn(["weather_based", "scheduled", "custom"])
    .withMessage("Invalid reminder type"),

  body("title")
    .notEmpty()
    .withMessage("Title is required")
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be between 3 and 100 characters"),

  body("message")
    .notEmpty()
    .withMessage("Message is required")
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage("Message must be between 5 and 500 characters"),

  body("trigger_condition")
    .optional()
    .isObject()
    .withMessage("Trigger condition must be an object"),

  body("scheduled_time")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format"),

  body("repeat_days")
    .optional()
    .isArray()
    .withMessage("Repeat days must be an array"),

  body("is_active")
    .optional()
    .isBoolean()
    .withMessage("is_active must be a boolean"),
];


// Update reminder validation
export const updateReminderValidation = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be between 3 and 100 characters"),

  body("message")
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage("Message must be between 5 and 500 characters"),

  body("trigger_condition")
    .optional()
    .isObject()
    .withMessage("Trigger condition must be an object"),

  body("scheduled_time")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format"),

  body("is_active")
    .optional()
    .isBoolean()
    .withMessage("is_active must be a boolean"),
];
