import Reminder from "../models/Reminder.js";
import { validationResult } from "express-validator";
import mongoose from "mongoose";

// ─── Create Reminder ───────────────────────────────────────────────────────────
const createReminder = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ status: "error", errors: errors.array() });
    }

    // Validate and convert userId to ObjectId
    let userId;
    try {
      userId = new mongoose.Types.ObjectId(req.body.user_id);
    } catch {
      return res
        .status(400)
        .json({ status: "error", message: "Invalid user ID format" });
    }

    const reminderData = {
      userId: userId,
      reminderType: req.body.reminder_type,
      title: req.body.title,
      message: req.body.message,
      triggerCondition: req.body.trigger_condition,
      temperatureThreshold: req.body.temperature_threshold,
      scheduledTime: req.body.scheduled_time,
      repeatDays: req.body.repeat_days || [],
      isActive: req.body.is_active !== undefined ? req.body.is_active : true,
    };

    const reminder = await Reminder.create(reminderData);

    res.status(201).json({
      status: "success",
      message: "Reminder created successfully",
      data: {
        reminder_id: reminder._id,
        created_at: reminder.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get All Reminders ─────────────────────────────────────────────────────────
const getAllReminders = async (req, res, next) => {
  try {
    const { user_id, is_active, reminder_type } = req.query;
    const query = {};

    if (user_id) {
      try {
        query.userId = new mongoose.Types.ObjectId(user_id);
      } catch {
        return res
          .status(400)
          .json({ status: "error", message: "Invalid user ID format" });
      }
    }

    if (is_active !== undefined) query.isActive = is_active === "true";
    if (reminder_type) query.reminderType = reminder_type;

    const reminders = await Reminder.find(query)
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({
      status: "success",
      total_count: reminders.length,
      data: reminders.map((r) => ({
        reminder_id: r._id,
        title: r.title,
        reminder_type: r.reminderType,
        trigger_condition: r.triggerCondition,
        temperature_threshold: r.temperatureThreshold,
        scheduled_time: r.scheduledTime,
        repeat_days: r.repeatDays,
        is_active: r.isActive,
        last_triggered: r.lastTriggeredAt,
        trigger_count: r.triggerCount,
        created_at: r.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Reminder By ID ────────────────────────────────────────────────────────
const getReminderById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ status: "error", message: "Invalid reminder ID format" });
    }

    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) {
      return res
        .status(404)
        .json({ status: "error", message: "Reminder not found" });
    }

    res.status(200).json({
      status: "success",
      data: {
        reminder_id: reminder._id,
        user_id: reminder.userId,
        title: reminder.title,
        message: reminder.message,
        reminder_type: reminder.reminderType,
        trigger_condition: reminder.triggerCondition,
        temperature_threshold: reminder.temperatureThreshold,
        scheduled_time: reminder.scheduledTime,
        repeat_days: reminder.repeatDays,
        is_active: reminder.isActive,
        last_triggered_at: reminder.lastTriggeredAt,
        trigger_count: reminder.triggerCount,
        created_at: reminder.createdAt,
        updated_at: reminder.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Update Reminder ───────────────────────────────────────────────────────────
const updateReminder = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ status: "error", message: "Invalid reminder ID format" });
    }

    const updateData = {};
    if (req.body.title) updateData.title = req.body.title;
    if (req.body.message) updateData.message = req.body.message;
    if (req.body.trigger_condition)
      updateData.triggerCondition = req.body.trigger_condition;
    if (req.body.temperature_threshold !== undefined)
      updateData.temperatureThreshold = req.body.temperature_threshold;
    if (req.body.scheduled_time)
      updateData.scheduledTime = req.body.scheduled_time;
    if (req.body.repeat_days) updateData.repeatDays = req.body.repeat_days;
    if (req.body.is_active !== undefined)
      updateData.isActive = req.body.is_active;

    const reminder = await Reminder.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true },
    );

    if (!reminder) {
      return res
        .status(404)
        .json({ status: "error", message: "Reminder not found" });
    }

    res.status(200).json({
      status: "success",
      message: "Reminder updated successfully",
      data: {
        reminder_id: reminder._id,
        updated_at: reminder.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Reminder ───────────────────────────────────────────────────────────
const deleteReminder = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ status: "error", message: "Invalid reminder ID format" });
    }

    const reminder = await Reminder.findByIdAndDelete(req.params.id);
    if (!reminder) {
      return res
        .status(404)
        .json({ status: "error", message: "Reminder not found" });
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
