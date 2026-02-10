import Reminder from "../models/Reminder.js";
import { validationResult } from "express-validator";

//Create new Reminder
export const createReminder = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: "error",
        errors: errors.array(),
      });
    }

    const reminderData = {
      userId: req.body.user_id,
      reminderType: req.body.reminder_type,
      title: req.body.title,
      message: req.body.message,
      triggerCondition: req.body.trigger_condition,
      scheduledTime: req.body.scheduled_time,
      repeatDays: req.body.repeat_days,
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

// Read all reminders
export const getAllReminders = async (req, res, next) => {
  try {
    const { user_id, is_active, reminder_type } = req.query;

    // Build query
    const query = {};
    if (user_id) query.userId = user_id;
    if (is_active !== undefined) query.isActive = is_active === "true";
    if (reminder_type) query.reminderType = reminder_type;

    const reminders = await Reminder.find(query)
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({
      status: "success",
      total_count: reminders.length,
      data: reminders.map((reminder) => ({
        reminder_id: reminder._id,
        title: reminder.title,
        reminder_type: reminder.reminderType,
        trigger_condition: reminder.triggerCondition,
        scheduled_time: reminder.scheduledTime,
        is_active: reminder.isActive,
        last_triggered: reminder.lastTriggeredAt,
        trigger_count: reminder.triggerCount,
        created_at: reminder.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// Read a one reminder
export const getReminderById = async (req, res, next) => {
  try {
    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({
        status: "error",
        message: "Reminder not found",
      });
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

// Update reminder
export const updateReminder = async (req, res, next) => {
  try {
    const updateData = {};

    // Only update fields that are provided
    if (req.body.title) updateData.title = req.body.title;
    if (req.body.message) updateData.message = req.body.message;
    if (req.body.trigger_condition)
      updateData.triggerCondition = req.body.trigger_condition;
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
      return res.status(404).json({
        status: "error",
        message: "Reminder not found",
      });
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

// // PATCH - Toggle reminder status
// export const toggleReminderStatus = async (req, res, next) => {
//   try {
//     const reminder = await Reminder.findById(req.params.id);

//     if (!reminder) {
//       return res.status(404).json({
//         status: "error",
//         message: "Reminder not found",
//       });
//     }

//     reminder.isActive = req.body.is_active;
//     await reminder.save();

//     res.status(200).json({
//       status: "success",
//       message: `Reminder ${reminder.isActive ? "enabled" : "disabled"}`,
//       data: {
//         reminder_id: reminder._id,
//         is_active: reminder.isActive,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// Delete reminder
export const deleteReminder = async (req, res, next) => {
  try {
    const reminder = await Reminder.findByIdAndDelete(req.params.id);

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
