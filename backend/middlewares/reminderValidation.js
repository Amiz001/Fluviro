import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

const REMINDER_TYPES = ["weather_based", "scheduled", "custom"];
const TRIGGER_CONDITIONS = ["rainy", "sunny", "cloudy", "high_temperature"];

/* ─────────────────────────────────────────────
   Validation Error Handler Middleware
───────────────────────────────────────────── */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: "error",
      errors: errors.array(),
    });
  }
  next();
};

/* ─────────────────────────────────────────────
   CREATE REMINDER VALIDATION
───────────────────────────────────────────── */
export const createReminderValidation = [
  // user_id
  body("user_id").custom((value, { req }) => {
    const v = value ?? req.body.userId;
    if (!v) throw new Error("user_id is required");
    if (!mongoose.Types.ObjectId.isValid(v)) {
      throw new Error("user_id must be a valid MongoDB ObjectId");
    }
    req.body.user_id = v; // normalize
    return true;
  }),

  // reminder_type
  body("reminder_type").custom((value, { req }) => {
    const v = value ?? req.body.reminderType;
    if (!v) throw new Error("reminder_type is required");
    if (!REMINDER_TYPES.includes(v)) {
      throw new Error(`reminder_type must be: ${REMINDER_TYPES.join(", ")}`);
    }
    req.body.reminder_type = v; // normalize
    return true;
  }),

  // title
  body("title").notEmpty().withMessage("title is required").trim(),

  // message
  body("message").notEmpty().withMessage("message is required").trim(),

  // reminder_time (Date) required for weather_based and scheduled
  body("reminder_time").custom((value, { req }) => {
    const type = req.body.reminder_type ?? req.body.reminderType;
    if (!type || !["weather_based", "scheduled"].includes(type)) return true;
    const v = value ?? req.body.reminderTime;
    if (!v) throw new Error("reminder_time is required");
    if (isNaN(Date.parse(v)))
      throw new Error("reminder_time must be a valid ISO date/time");
    req.body.reminder_time = v; // normalize
    return true;
  }),

  // scheduled_time (only for scheduled type)
  body("scheduled_time").custom((value, { req }) => {
    const type = req.body.reminder_type ?? req.body.reminderType;

    // If not scheduled, ignore this field completely
    if (type !== "scheduled") {
      // 🚨 CRITICAL: Remove the field from body if it exists
      delete req.body.scheduled_time;
      delete req.body.scheduledTime;
      return true;
    }

    const v = value ?? req.body.scheduledTime;

    // If scheduled type but no value provided
    if (!v || v === "") {
      throw new Error("scheduled_time is required for scheduled reminders");
    }

    // Validate format
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(v)) {
      throw new Error("scheduled_time must be in HH:MM format");
    }

    req.body.scheduled_time = v;
    return true;
  }),
  // trigger_condition (only for weather_based type)
  body("trigger_condition").custom((value, { req }) => {
    const type = req.body.reminder_type ?? req.body.reminderType;
    if (type !== "weather_based") return true;
    const v = value ?? req.body.triggerCondition;
    if (!v)
      throw new Error(
        "trigger_condition is required for weather-based reminders",
      );
    if (!TRIGGER_CONDITIONS.includes(v))
      throw new Error(
        `trigger_condition must be: ${TRIGGER_CONDITIONS.join(", ")}`,
      );
    req.body.trigger_condition = v; // normalize
    return true;
  }),

  // temperature_threshold (only when trigger_condition === high_temperature)
  body("temperature_threshold").custom((value, { req }) => {
    const trig = req.body.trigger_condition ?? req.body.triggerCondition;
    if (trig !== "high_temperature") return true;
    const v = value ?? req.body.temperatureThreshold;
    if (v === undefined || v === null)
      throw new Error(
        "temperature_threshold is required when trigger_condition is high_temperature",
      );
    const num = parseFloat(v);
    if (isNaN(num) || num < -50 || num > 60)
      throw new Error("temperature_threshold must be between -50 and 60");
    req.body.temperature_threshold = num; // normalize
    return true;
  }),

  validate,
];

/* ─────────────────────────────────────────────
   UPDATE REMINDER VALIDATION
───────────────────────────────────────────── */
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

  body("reminder_type")
    .optional()
    .custom((value, { req }) => {
      const v = value ?? req.body.reminderType;
      if (v === undefined) return true;
      if (!REMINDER_TYPES.includes(v))
        throw new Error(`reminder_type must be: ${REMINDER_TYPES.join(", ")}`);
      req.body.reminder_type = v;
      return true;
    }),

  body("scheduled_time")
    .optional()
    .custom((value, { req }) => {
      const v = value ?? req.body.scheduledTime;
      if (v === undefined) return true;
      if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(v))
        throw new Error("scheduled_time must be in HH:MM format");
      req.body.scheduled_time = v;
      return true;
    }),

  body("trigger_condition")
    .optional()
    .custom((value, { req }) => {
      const v = value ?? req.body.triggerCondition;
      if (v === undefined) return true;
      if (!TRIGGER_CONDITIONS.includes(v))
        throw new Error(
          `trigger_condition must be: ${TRIGGER_CONDITIONS.join(", ")}`,
        );
      req.body.trigger_condition = v;
      return true;
    }),

  body("temperature_threshold")
    .optional()
    .custom((value, { req }) => {
      const v = value ?? req.body.temperatureThreshold;
      if (v === undefined || v === null) return true;
      const num = parseFloat(v);
      if (isNaN(num) || num < -50 || num > 60)
        throw new Error("temperature_threshold must be between -50 and 60");
      req.body.temperature_threshold = num;
      return true;
    }),

  body("reminder_time")
    .optional()
    .custom((value, { req }) => {
      const v = value ?? req.body.reminderTime;
      if (v === undefined) return true;
      if (isNaN(Date.parse(v)))
        throw new Error("reminder_time must be a valid ISO date/time");
      req.body.reminder_time = v;
      return true;
    }),

  validate,
];
