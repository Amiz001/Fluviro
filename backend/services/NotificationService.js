import mongoose from "mongoose";
import Notification from "../models/Notification.js";

const normalizeUserId = (userId) => {
  if (!userId) return userId;
  if (mongoose.Types.ObjectId.isValid(userId)) {
    return new mongoose.Types.ObjectId(userId);
  }
  return userId;
};

export const getUnreadCount = async (userId) => {
  const normalizedUserId = normalizeUserId(userId);
  return Notification.countDocuments({ userId: normalizedUserId, isRead: false });
};


export const createNotification = async (payload) => {
  const notificationPayload = {
    ...payload,
    userId: normalizeUserId(payload.userId),
    reminderId: payload.reminderId ? normalizeUserId(payload.reminderId) : null,
  };

  return Notification.create(notificationPayload);
};

export const markAsRead = async (id, userId) => {
  const normalizedUserId = normalizeUserId(userId);
  return Notification.findOneAndUpdate(
    { _id: id, userId: normalizedUserId },
    { $set: { isRead: true } },
    { new: true }
  );
};

export const markAllAsRead = async (userId) => {
  const normalizedUserId = normalizeUserId(userId);
  return Notification.updateMany(
    { userId: normalizedUserId, isRead: false },
    { $set: { isRead: true } }
  );
};

export const deleteNotification = async (id, userId) => {
  const normalizedUserId = normalizeUserId(userId);
  return Notification.deleteOne({ _id: id, userId: normalizedUserId });
};

export const deleteAllNotifications = async (userId) => {
  const normalizedUserId = normalizeUserId(userId);
  return Notification.deleteMany({ userId: normalizedUserId });
};
