import mongoose from "mongoose";
import { DateTime } from "luxon";
import Reminder from "../models/Reminder.js";
import WaterMeter from "../models/WaterMeter.js";

export const normalizeTime = (time) => {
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

const formatReminder = (reminder) => {
  const r = reminder.toObject ? reminder.toObject() : reminder;
  return {
    _id: r._id,
    title: r.title,
    message: r.message,
    scheduledTime: r.scheduledTime,
    day: r.day,
    meterName: r.meterName,
    meterId: r.meterId,
    location: r.location,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
};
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

  
    const meter = await WaterMeter.findOne({
      $or: [
        { userId: new mongoose.Types.ObjectId(userId) },
        { userId: userId },
      ],
    });

    if (!meter) {
  
      const allMeters = await WaterMeter.find({}).select("userId meterName");
      console.log("[createReminder] Searching userId:", userId);
      console.log(
        "[createReminder] All WaterMeters in DB:",
        allMeters.map((m) => ({
          meterName: m.meterName,
          userId: m.userId,
          userIdStr: m.userId?.toString(),
        })),
      );
      return res.status(404).json({
        message:
          "No water meter found for this user. Please add a water meter first.",
        debug_searched: userId,
        debug_allMeters: allMeters.map((m) => ({
          meterName: m.meterName,
          storedUserId: m.userId?.toString(),
        })),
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
      message,
      scheduledTime: normalizedTime,
      day: reminderDay,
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
    const reminders = await Reminder.find(filter).sort({ scheduledTime: 1 });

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