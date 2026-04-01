import { DateTime } from "luxon";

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
export const normalizeDate = (dateText) => {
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

export const dayFromDate = (dateText) =>
  DateTime.fromFormat(dateText, "yyyy-MM-dd", {
    zone: "Asia/Colombo",
  }).toFormat("EEEE");

export const dateFromDay = (dayName, ALLOWED_DAYS) => {
  const now = DateTime.now().setZone("Asia/Colombo").startOf("day");
  const target = ALLOWED_DAYS.indexOf(dayName);

  if (target < 0) return now.toFormat("yyyy-MM-dd");

  const todayIdx = now.weekday % 7;
  const targetIdx = (target + 1) % 7;
  const diff = (targetIdx - todayIdx + 7) % 7;

  return now.plus({ days: diff }).toFormat("yyyy-MM-dd");
};