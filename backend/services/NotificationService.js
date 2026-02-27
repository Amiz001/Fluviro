import Notification from "../models/Notification.js";

// Create notification
export const createNotification = async ({
  userId,
  title,
  message,
  type = "system",
  link = null,
  reminderId = null,
  day = null,
  scheduledTime = null,
}) => {
  return await Notification.create({
    userId,
    title,
    message,
    type,
    reminderId,
    day,
    scheduledTime,
    link,
  });
};

// Get all notifications for a user
export const getUserNotifications = async (userId) => {
  return await Notification.find({ userId }).sort({ createdAt: -1 });
};

// Get unread notifications count
export const getUnreadCount = async (userId) => {
  return await Notification.countDocuments({ userId, isRead: false });
};

// Mark one notification as read
export const markAsRead = async (notificationId, userId) => {
  return await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true },
    { new: true }
  );
};

// Mark all as read
export const markAllAsRead = async (userId) => {
  return await Notification.updateMany(
    { userId, isRead: false },
    { isRead: true }
  );
};

// Delete one notification
export const deleteNotification = async (notificationId, userId) => {
  return await Notification.findOneAndDelete({
    _id: notificationId,
    userId,
  });
};

// Delete all notifications of a user
export const deleteAllNotifications = async (userId) => {
  return await Notification.deleteMany({ userId });
};
