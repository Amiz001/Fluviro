import Reminder from "../models/Reminder.js";
import { validationResult } from "express-validator";
import mongoose from "mongoose";

// Helper to validate ObjectId
const isValidObjectId = (id) => {
  try {
    return new mongoose.Types.ObjectId(id);
  } catch {
    return null;
  }
};

// Helper to format reminder response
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

const createReminder = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ status: "error", errors: errors.array() });

    const userId = isValidObjectId(req.body.user_id);
    if (!userId)
      return res
        .status(400)
        .json({ status: "error", message: "Invalid user ID format" });

    const reminder = await Reminder.create({
      userId,
      reminderType: req.body.reminder_type,
      title: req.body.title,
      message: req.body.message,
      triggerCondition: req.body.trigger_condition,
      temperatureThreshold: req.body.temperature_threshold,
      scheduledTime: req.body.scheduled_time,
      repeatDays: req.body.repeat_days || [],
      isActive: req.body.is_active !== undefined ? req.body.is_active : true,
    });

    res.status(201).json({
      status: "success",
      message: "Reminder created successfully",
      data: { reminder_id: reminder._id, created_at: reminder.createdAt },
    });
  } catch (error) {
    next(error);
  }
};

const getAllReminders = async (req, res, next) => {
  try {
    const { user_id, is_active, reminder_type } = req.query;
    const query = {};

    if (user_id) {
      const validId = isValidObjectId(user_id);
      if (!validId)
        return res
          .status(400)
          .json({ status: "error", message: "Invalid user ID format" });
      query.userId = validId;
    }
    if (is_active !== undefined) query.isActive = is_active === "true";
    if (reminder_type) query.reminderType = reminder_type;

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

const getReminderById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res
        .status(400)
        .json({ status: "error", message: "Invalid reminder ID format" });

    const reminder = await Reminder.findById(req.params.id);
    if (!reminder)
      return res
        .status(404)
        .json({ status: "error", message: "Reminder not found" });

    res.status(200).json({ status: "success", data: formatReminder(reminder) });
  } catch (error) {
    next(error);
  }
};

const updateReminder = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res
        .status(400)
        .json({ status: "error", message: "Invalid reminder ID format" });

    const updateData = {};
    const fields = [
      "title",
      "message",
      "trigger_condition",
      "temperature_threshold",
      "scheduled_time",
      "repeat_days",
      "is_active",
    ];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        const key =
          field === "trigger_condition"
            ? "triggerCondition"
            : field === "temperature_threshold"
              ? "temperatureThreshold"
              : field === "scheduled_time"
                ? "scheduledTime"
                : field === "repeat_days"
                  ? "repeatDays"
                  : field === "is_active"
                    ? "isActive"
                    : field;
        updateData[key] = req.body[field];
      }
    });

    const reminder = await Reminder.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true },
    );
    if (!reminder)
      return res
        .status(404)
        .json({ status: "error", message: "Reminder not found" });

    res.status(200).json({
      status: "success",
      message: "Reminder updated successfully",
      data: { reminder_id: reminder._id, updated_at: reminder.updatedAt },
    });
  } catch (error) {
    next(error);
  }
};

const deleteReminder = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res
        .status(400)
        .json({ status: "error", message: "Invalid reminder ID format" });

    const reminder = await Reminder.findByIdAndDelete(req.params.id);
    if (!reminder)
      return res
        .status(404)
        .json({ status: "error", message: "Reminder not found" });

    res
      .status(200)
      .json({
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
