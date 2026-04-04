import mongoose from "mongoose";
import { DateTime } from "luxon";
import Reminder from "../models/Reminder.js";
import Notification from "../models/Notification.js";
import WaterMeter from "../models/WaterMeter.js";
import {
  normalizeTime,
  normalizeDate,
  dateFromDay,
} from "../utils/dateTimeUtils.js";
import { formatReminder } from "../utils/reminderFormatter.js";
import { ALLOWED_DAYS } from "../constants/days.js";
import { getCurrentWeatherForUser } from "../services/ReminderService.js";

const parseBooleanFlag = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return ["true", "1", "yes", "on"].includes(normalized);
  }
  return false;
};

//Create a new reminder
export const createReminder = async (req, res) => {
  try {
    const {
      userId,
      title,
      message,
      notes,
      time,
      scheduledTime,
      date,
      day,
      notifyEmail,
      notifyNotification,
    } = req.body;

    const rawTime = time || scheduledTime;

    // Validate required base fields early.
    if (!userId || !title || !rawTime) {
      return res
        .status(400)
        .json({ message: "userId, title, and time are required" });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    let normalizedTime;
    let normalizedDate;

    try {
      // Normalize time/date so downstream logic always gets a consistent format.
      normalizedTime = normalizeTime(rawTime);

      if (date) {
        normalizedDate = normalizeDate(date);
      } else if (day) {
        if (!ALLOWED_DAYS.includes(day)) {
          return res.status(400).json({ message: `Invalid day: ${day}` });
        }
        normalizedDate = dateFromDay(day, ALLOWED_DAYS);
      } else {
        normalizedDate = DateTime.now()
          .setZone("Asia/Colombo")
          .toFormat("yyyy-MM-dd");
      }
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }

    // A reminder must be tied to an existing meter/location.
    const meter = await WaterMeter.findOne({
      $or: [
        { userId: new mongoose.Types.ObjectId(userId) },
        { userId: userId },
      ],
    });

    if (!meter) {
      return res.status(404).json({
        message:
          "No water meter found for this user. Please add a water meter first.",
      });
    }

    if (meter.location?.lat == null || meter.location?.lon == null) {
      return res.status(400).json({
        message: `Water meter "${meter.meterName}" has no location saved.`,
      });
    }

    const reminder = new Reminder({
      userId,
      title,
      date: normalizedDate,
      time: normalizedTime,
      notes: notes ?? message ?? null,
      notifyEmail: parseBooleanFlag(notifyEmail),
      notifyNotification: parseBooleanFlag(notifyNotification),
      meterName: meter.meterName,
      meterId: meter._id,
      location: {
        lat: meter.location.lat,
        lon: meter.location.lon,
        locationName: meter.location.locationName || null,
      },
    });

    await reminder.save();

    res.status(201).json({
      message: "Reminder created successfully",
      reminder: formatReminder(reminder),
    });
  } catch (error) {
    console.error("Error in createReminder:", error);
    res.status(500).json({ message: "Server error" });
  }
};

//get all reminders 
export const getAllReminders = async (req, res) => {
  try {
    const { userId } = req.query;

    if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    const filter = userId ? { userId } : {};
    const reminders = await Reminder.find(filter).sort({ date: 1, time: 1 });

    res.status(200).json(reminders.map(formatReminder));
  } catch (error) {
    console.error("Error in getAllReminders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

//Get a reminder by ID
export const getReminderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid reminder ID" });
    }

    const reminder = await Reminder.findById(id);

    if (!reminder) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    res.status(200).json(formatReminder(reminder));
  } catch (error) {
    console.error("Error in getReminderById:", error);
    res.status(500).json({ message: "Server error" });
  }
};

//Update a reminder
export const updateReminder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid reminder ID" });
    }

    const {
      time,
      scheduledTime,
      date,
      day,
      notes,
      message,
      notifyEmail,
      notifyNotification,
    } = req.body;
    const updateData = { ...req.body };

    // Support legacy message field by mapping it into notes when needed.
    if (message !== undefined && notes === undefined) {
      updateData.notes = message;
    }

    if (time || scheduledTime) {
      try {
        updateData.time = normalizeTime(time || scheduledTime);
      } catch (err) {
        return res.status(400).json({ message: err.message });
      }
    }

    if (date) {
      try {
        updateData.date = normalizeDate(date);
      } catch (err) {
        return res.status(400).json({ message: err.message });
      }
    } else if (day) {
      // If only day is provided, convert it to the next matching date.
      if (!ALLOWED_DAYS.includes(day)) {
        return res.status(400).json({ message: `Invalid day: ${day}` });
      }
      updateData.date = dateFromDay(day, ALLOWED_DAYS);
    }

    delete updateData.day;
    delete updateData.message;
    delete updateData.scheduledTime;

    if (notifyEmail !== undefined) {
      updateData.notifyEmail = parseBooleanFlag(notifyEmail);
    }

    if (notifyNotification !== undefined) {
      updateData.notifyNotification = parseBooleanFlag(notifyNotification);
    }

    const updatedReminder = await Reminder.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedReminder) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    res.status(200).json({
      message: "Reminder updated successfully",
      reminder: formatReminder(updatedReminder),
    });
  } catch (error) {
    console.error("Error in updateReminder:", error);
    res.status(500).json({ message: "Server error" });
  }
};

//Delete a reminder
export const deleteReminder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid reminder ID" });
    }

    const deletedReminder = await Reminder.findByIdAndDelete(id);

    if (!deletedReminder) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    // Keep notifications in sync by removing reminder-linked records.
    await Notification.deleteMany({ reminderId: deletedReminder._id });

    res.status(200).json({ message: "Reminder deleted successfully" });
  } catch (error) {
    console.error("Error in deleteReminder:", error);
    res.status(500).json({ message: "Server error" });
  }
};

//get current weather for user's location
export const getCurrentWeather = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid userId" });
    }

    const payload = await getCurrentWeatherForUser(userId);
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Error in getCurrentWeather:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
