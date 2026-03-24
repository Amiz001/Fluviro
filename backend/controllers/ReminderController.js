import mongoose from "mongoose";
import { DateTime } from "luxon";
import Reminder from "../models/Reminder.js";
import WaterMeter from "../models/WaterMeter.js";

export const normalizeTime = (time) => {
  if (!time || typeof time !== "string") {
    throw new Error("Time must be in HH:mm or h:mm AM/PM format");
  }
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

const normalizeDate = (dateText) => {
  if (!dateText || typeof dateText !== "string") {
    throw new Error("Date must be in YYYY-MM-DD format");
  }

  const parsed = DateTime.fromFormat(dateText.trim(), "yyyy-MM-dd", {
    zone: "Asia/Colombo",
  });

  if (!parsed.isValid) {
    throw new Error("Date must be in YYYY-MM-DD format");
  }

  return parsed.toFormat("yyyy-MM-dd");
};

const dayFromDate = (dateText) =>
  DateTime.fromFormat(dateText, "yyyy-MM-dd", { zone: "Asia/Colombo" }).toFormat(
    "EEEE",
  );

const dateFromDay = (dayName) => {
  const now = DateTime.now().setZone("Asia/Colombo").startOf("day");
  const target = ALLOWED_DAYS.indexOf(dayName);
  if (target < 0) return now.toFormat("yyyy-MM-dd");

  const todayIdx = now.weekday % 7;
  const targetIdx = (target + 1) % 7;
  const diff = (targetIdx - todayIdx + 7) % 7;
  return now.plus({ days: diff }).toFormat("yyyy-MM-dd");
};

const formatReminder = (reminder) => {
  const r = reminder.toObject ? reminder.toObject() : reminder;
  return {
    _id: r._id,
    title: r.title,
    date: r.date,
    time: r.time,
    notes: r.notes,
    notifyEmail: !!r.notifyEmail,
    notifyNotification: !!r.notifyNotification,
    // Backward-compatible aliases for older clients.
    message: r.notes || "",
    scheduledTime: r.time,
    day: r.date ? dayFromDate(r.date) : getTodayName(),
    meterName: r.meterName,
    meterId: r.meterId,
    location: r.location,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
};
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

    if (!userId || !title || !rawTime)
      return res
        .status(400)
        .json({ message: "userId, title, and time are required" });

    if (!mongoose.Types.ObjectId.isValid(userId))
      return res.status(400).json({ message: "Invalid userId" });

    let normalizedTime;
    let normalizedDate;
    try {
      normalizedTime = normalizeTime(rawTime);
      if (date) {
        normalizedDate = normalizeDate(date);
      } else if (day) {
        if (!ALLOWED_DAYS.includes(day)) {
          return res.status(400).json({ message: `Invalid day: ${day}` });
        }
        normalizedDate = dateFromDay(day);
      } else {
        normalizedDate = DateTime.now()
          .setZone("Asia/Colombo")
          .toFormat("yyyy-MM-dd");
      }
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }

  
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
      notifyEmail: !!notifyEmail,
      notifyNotification: !!notifyNotification,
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

export const getAllReminders = async (req, res) => {
  try {
    const { userId } = req.query;

    if (userId && !mongoose.Types.ObjectId.isValid(userId))
      return res.status(400).json({ message: "Invalid userId" });

    const filter = userId ? { userId } : {};
    const reminders = await Reminder.find(filter).sort({ date: 1, time: 1 });

    res.status(200).json(reminders.map(formatReminder));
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

    res.status(200).json(formatReminder(reminder));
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

    const { time, scheduledTime, date, day, notes, message } = req.body;
    const updateData = { ...req.body };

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
      if (!ALLOWED_DAYS.includes(day)) {
        return res.status(400).json({ message: `Invalid day: ${day}` });
      }
      updateData.date = dateFromDay(day);
    }

    delete updateData.day;
    delete updateData.message;
    delete updateData.scheduledTime;

    const updatedReminder = await Reminder.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedReminder)
      return res.status(404).json({ message: "Reminder not found" });

    res.status(200).json({
      message: "Reminder updated successfully",
      reminder: formatReminder(updatedReminder),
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