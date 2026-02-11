import { body } from "express-validator";

const REMINDER_TYPES = ["weather_based", "scheduled", "custom"];
const TRIGGER_CONDITIONS = ["rainy", "sunny", "cloudy", "high_temperature"];

export const createReminderValidation = [
  body("user_id").notEmpty().withMessage("user_id is required"),

  body("reminder_type")
    .notEmpty()
    .withMessage("reminder_type is required")
    .isIn(REMINDER_TYPES)
    .withMessage(`reminder_type must be: ${REMINDER_TYPES.join(", ")}`),

  body("title").notEmpty().withMessage("title is required").trim(),
  body("message").notEmpty().withMessage("message is required").trim(),

  body("scheduled_time")
    .if(body("reminder_type").equals("scheduled"))
    .notEmpty()
    .withMessage("scheduled_time is required for scheduled reminders")
    .matches(/^\d{2}:\d{2}$/)
    .withMessage("scheduled_time must be in HH:MM format"),

  body("trigger_condition")
    .if(body("reminder_type").equals("weather_based"))
    .notEmpty()
    .withMessage("trigger_condition is required for weather_based reminders")
    .isIn(TRIGGER_CONDITIONS)
    .withMessage(`trigger_condition must be: ${TRIGGER_CONDITIONS.join(", ")}`),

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
    .isIn(TRIGGER_CONDITIONS)
    .withMessage(`trigger_condition must be: ${TRIGGER_CONDITIONS.join(", ")}`),
];
