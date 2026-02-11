import { body } from "express-validator";

export const createReminderValidation = [
  body("user_id").notEmpty().withMessage("user_id is required"),

  body("reminder_type")
    .notEmpty()
    .withMessage("reminder_type is required")
    .isIn(["weather_based", "scheduled", "custom"])
    .withMessage("reminder_type must be: weather_based, scheduled, or custom"),

  body("title").notEmpty().withMessage("title is required").trim(),

  body("message").notEmpty().withMessage("message is required").trim(),

  // scheduled_time is required only for scheduled type
  body("scheduled_time")
    .if(body("reminder_type").equals("scheduled"))
    .notEmpty()
    .withMessage("scheduled_time is required for scheduled reminders")
    .matches(/^\d{2}:\d{2}$/)
    .withMessage("scheduled_time must be in HH:MM format"),

  // trigger_condition is required only for weather_based type
  body("trigger_condition")
    .if(body("reminder_type").equals("weather_based"))
    .notEmpty()
    .withMessage("trigger_condition is required for weather_based reminders")
    .isIn(["rainy", "sunny", "cloudy", "high_temperature"])
    .withMessage(
      "trigger_condition must be: rainy, sunny, cloudy, or high_temperature",
    ),

  // temperature_threshold is required if trigger_condition is high_temperature
  body("temperature_threshold")
    .if(body("trigger_condition").equals("high_temperature"))
    .notEmpty()
    .withMessage(
      "temperature_threshold is required when trigger_condition is high_temperature",
    )
    .isNumeric()
    .withMessage("temperature_threshold must be a number"),
];

export const updateReminderValidation = [
  body("title")
    .optional()
    .notEmpty()
    .withMessage("title cannot be empty")
    .trim(),

  body("message")
    .optional()
    .notEmpty()
    .withMessage("message cannot be empty")
    .trim(),

  body("scheduled_time")
    .optional()
    .matches(/^\d{2}:\d{2}$/)
    .withMessage("scheduled_time must be in HH:MM format"),

  body("trigger_condition")
    .optional()
    .isIn(["rainy", "sunny", "cloudy", "high_temperature"])
    .withMessage("Invalid trigger_condition"),
];
