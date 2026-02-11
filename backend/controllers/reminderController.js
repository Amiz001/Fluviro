import Reminder from "../models/Reminder.js";
import { validationResult } from "express-validator";
import mongoose from "mongoose";

/* ===============================
   Helper: Validate ObjectId
================================ */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/* ===============================
   Helper: Format Response
================================ */
const formatReminder = (r) => ({
  user_id: r.userId,
  reminder_id: r._id,
  title: r.title,
  message: r.message,
  reminder_type: r.reminderType,
  trigger_condition: r.triggerCondition,
  temperature_threshold: r.temperatureThreshold,
  scheduled_time: r.scheduledTime,
  repeat_days: r.repeatDays,
  is_active: r.isActive,
  last_triggered_at: r.lastTriggeredAt,
  trigger_count: r.triggerCount,
  created_at: r.createdAt,
  updated_at: r.updatedAt,
});

/* ===============================
   CREATE REMINDER
================================ */
// In reminderController.js - UPDATE the createReminder function
const createReminder = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: "error",
        errors: errors.array(),
      });
    }

    const { user_id } = req.body;

    if (!isValidObjectId(user_id)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid user ID format",
      });
    }

    // 🚨 FIX: Only include scheduledTime if it's a scheduled reminder AND has value
    let scheduledTime = null;
    if (req.body.reminder_type === "scheduled" && req.body.scheduled_time) {
      scheduledTime = req.body.scheduled_time;
    }

    const reminder = await Reminder.create({
      userId: user_id,
      reminderType: req.body.reminder_type,
      title: req.body.title,
      message: req.body.message,
      triggerCondition: req.body.reminder_type === "weather_based" ? req.body.trigger_condition : null,
      temperatureThreshold: req.body.trigger_condition === "high_temperature" ? req.body.temperature_threshold : null,
      scheduledTime: scheduledTime, // ✅ Only set for scheduled reminders
      reminderTime: req.body.reminder_time || null,
      repeatDays: req.body.repeat_days || [],
      isActive: req.body.is_active !== undefined ? req.body.is_active : true,
    });

    res.status(201).json({
      status: "success",
      message: "Reminder created successfully",
      data: formatReminder(reminder),
    });
  } catch (error) {
    // 🚨 Add better error logging
    console.error("Create reminder error:", error);
    next(error);
  }
};
/* ===============================
   GET ALL REMINDERS
================================ */
const getAllReminders = async (req, res, next) => {
  try {
    const { user_id, is_active, reminder_type } = req.query;
    const query = {};

    if (user_id) {
      if (!isValidObjectId(user_id)) {
        return res.status(400).json({
          status: "error",
          message: "Invalid user ID format",
        });
      }
      query.userId = user_id;
    }

    if (is_active !== undefined) {
      query.isActive = is_active === "true";
    }

    if (reminder_type) {
      query.reminderType = reminder_type;
    }

    const reminders = await Reminder.find(query)
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({
      status: "success",
      total_count: reminders.length,
      data: reminders.map(formatReminder),
    });
  } catch (error) {
    next(error);
  }
};

/* ===============================
   GET REMINDER BY ID
================================ */
const getReminderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid reminder ID format",
      });
    }

    const reminder = await Reminder.findById(id);

    if (!reminder) {
      return res.status(404).json({
        status: "error",
        message: "Reminder not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: formatReminder(reminder),
    });
  } catch (error) {
    next(error);
  }
};

/* ===============================
   UPDATE REMINDER
================================ */
const updateReminder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid reminder ID format",
      });
    }

    const updateData = {};

    if (req.body.title !== undefined) updateData.title = req.body.title;

    if (req.body.message !== undefined) updateData.message = req.body.message;

    if (req.body.reminder_type !== undefined)
      updateData.reminderType = req.body.reminder_type;

    if (req.body.trigger_condition !== undefined)
      updateData.triggerCondition = req.body.trigger_condition;

    if (req.body.temperature_threshold !== undefined)
      updateData.temperatureThreshold = req.body.temperature_threshold;

    if (req.body.scheduled_time !== undefined)
      updateData.scheduledTime = req.body.scheduled_time;

    if (req.body.reminder_time !== undefined)
      updateData.reminderTime = req.body.reminder_time;

    if (req.body.repeat_days !== undefined)
      updateData.repeatDays = req.body.repeat_days;

    if (req.body.is_active !== undefined)
      updateData.isActive = req.body.is_active;

    const reminder = await Reminder.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!reminder) {
      return res.status(404).json({
        status: "error",
        message: "Reminder not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Reminder updated successfully",
      data: formatReminder(reminder),
    });
  } catch (error) {
    next(error);
  }
};

/* ===============================
   DELETE REMINDER
================================ */
const deleteReminder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid reminder ID format",
      });
    }

    const reminder = await Reminder.findByIdAndDelete(id);

    if (!reminder) {
      return res.status(404).json({
        status: "error",
        message: "Reminder not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Reminder deleted successfully",
      deleted_id: reminder._id,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createReminder,
  getAllReminders,
  getReminderById,
  updateReminder,
  deleteReminder,
};
