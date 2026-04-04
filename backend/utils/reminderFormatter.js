import { dayFromDate } from "./dateTimeUtils.js";

// Convert different truthy/falsy input types into a clean boolean flag.
const toBooleanFlag = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return ["true", "1", "yes", "on"].includes(normalized);
  }
  return false;
};

// Return a consistent reminder object for API responses.
export const formatReminder = (reminder) => {
  const r = reminder.toObject ? reminder.toObject() : reminder;

  return {
    _id: r._id,
    title: r.title,
    date: r.date,
    time: r.time,
    notes: r.notes,
    notifyEmail: toBooleanFlag(r.notifyEmail),
    notifyNotification: toBooleanFlag(r.notifyNotification),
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