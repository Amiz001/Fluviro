import { dayFromDate } from "./dateTimeUtils.js";

export const formatReminder = (reminder) => {
  const r = reminder.toObject ? reminder.toObject() : reminder;

  return {
    _id: r._id,
    title: r.title,
    date: r.date,
    time: r.time,
    notes: r.notes,
    notifyEmail: !!r.notifyEmail,
    notifyNotification: !!r.notifyNotification,
    message: r.notes || "",
    scheduledTime: r.time,
    day: r.date ? dayFromDate(r.date) : null,
    meterName: r.meterName,
    meterId: r.meterId,
    location: r.location,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
};