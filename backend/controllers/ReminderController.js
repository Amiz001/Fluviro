import mongoose from "mongoose";
import { DateTime } from "luxon";
import Reminder from "../models/Reminder.js";

const normalizeTime = (time) => {
  const parsed = DateTime.fromFormat(time.trim(), "h:mm a");
  if (parsed.isValid) return parsed.toFormat("HH:mm");

  const parsed24 = DateTime.fromFormat(time.trim(), "HH:mm");
  if (parsed24.isValid) return parsed24.toFormat("HH:mm");

  throw new Error("Time must be in HH:mm or h:mm AM/PM format");
};

const getTodayName = () =>
  DateTime.now().setZone("Asia/Colombo").toFormat("EEEE");

const ALLOWED_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const createReminder = async (req, res) => {
  try {
    const { userId, title, message, time, day } = req.body;
    const reminderDay = day || getTodayName();

    if (!userId || !title || !message || !time)
      return res
        .status(400)
        .json({ message: "userId, title, message, and time are required" });

    if (!mongoose.Types.ObjectId.isValid(userId))
      return res.status(400).json({ message: "Invalid userId" });

    if (!ALLOWED_DAYS.includes(reminderDay))
      return res.status(400).json({ message: `Invalid day: ${reminderDay}` });

    let normalizedTime;
    try {
      normalizedTime = normalizeTime(time);
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }

    const reminder = new Reminder({
      userId,
      title,
      message,
      scheduledTime: normalizedTime,
      day: reminderDay,
    });

    await reminder.save();

    res.status(201).json({
      message: "Reminder created successfully",
      reminder,
    });
  } catch (error) {
    console.error("Error in createReminder:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllReminders = async (req, res) => {
  try {
    const { userId } = req.query;

    if (userId && !mongoose.Types.ObjectId.isValid(userId))
      return res.status(400).json({ message: "Invalid userId" });

    const filter = userId ? { userId } : {};
    const reminders = await Reminder.find(filter).sort({ scheduledTime: 1 });

    res.status(200).json(reminders);
  } catch (error) {
    console.error("Error in getAllReminders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getReminderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid reminder ID" });

    const reminder = await Reminder.findById(id);
    if (!reminder)
      return res.status(404).json({ message: "Reminder not found" });

    res.status(200).json(reminder);
  } catch (error) {
    console.error("Error in getReminderById:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateReminder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid reminder ID" });

    const { time, day } = req.body;

    if (time) {
      try {
        req.body.scheduledTime = normalizeTime(time);
      } catch (err) {
        return res.status(400).json({ message: err.message });
      }
    }

    
    if (day && !ALLOWED_DAYS.includes(day))
      return res.status(400).json({ message: `Invalid day: ${day}` });

    const updatedReminder = await Reminder.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedReminder)
      return res.status(404).json({ message: "Reminder not found" });

    res.status(200).json({
      message: "Reminder updated successfully",
      reminder: updatedReminder,
    });
  } catch (error) {
    console.error("Error in updateReminder:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteReminder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid reminder ID" });

    const deletedReminder = await Reminder.findByIdAndDelete(id);
    if (!deletedReminder)
      return res.status(404).json({ message: "Reminder not found" });

    res.status(200).json({ message: "Reminder deleted successfully" });
  } catch (error) {
    console.error("Error in deleteReminder:", error);
    res.status(500).json({ message: "Server error" });
  }
};
