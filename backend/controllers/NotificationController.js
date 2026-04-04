import mongoose from "mongoose";
import Notification from "../models/Notification.js";
import * as notificationService from "../services/NotificationService.js";

//Create a new notification
export const createNotification = async (req, res) => {
  try {
    const {
      userId,
      reminderId = null,
      title,
      message,
      type = "reminder",
      scheduledTime = null,
      day = null,
      link = null,
      isRead = false,
    } = req.body;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res
        .status(400)
        .json({ status: "error", message: "Invalid or missing user ID" });
    }

    if (reminderId && !mongoose.Types.ObjectId.isValid(reminderId)) {
      return res
        .status(400)
        .json({ status: "error", message: "Invalid reminder ID" });
    }

    if (!title || !message) {
      return res.status(400).json({
        status: "error",
        message: "Both title and message are required",
      });
    }

    const notification = await notificationService.createNotification({
      userId,
      reminderId,
      title,
      message,
      type,
      scheduledTime,
      day,
      link,
      isRead,
    });

    res.status(201).json({ status: "success", data: notification });
  } catch (error) {
    console.error("DB Error in createNotification:", error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

//Get all notifications
export const getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.status(200).json({
      status: "success",
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    console.error("DB Error in getAllNotifications:", error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

//Get a notification by ID
export const getNotificationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ status: "error", message: "Invalid notification ID" });
    }

    const notification = await Notification.findById(id);

    if (!notification) {
      return res
        .status(404)
        .json({ status: "error", message: "Notification not found" });
    }

    res.status(200).json({ status: "success", data: notification });
  } catch (error) {
    console.error("DB Error in getNotificationById:", error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

export const getUserNotifications = async (req, res) => {
  try {
    const { userId } = req.params;

  
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res
        .status(400)
        .json({ status: "error", message: "Invalid or missing user ID" });
    }

    const notifications = await Notification.find({ userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      status: "success",
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    console.error("DB Error in getUserNotifications:", error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};


export const getUnreadCount = async (req, res) => {
  try {
    const count = await notificationService.getUnreadCount(req.params.userId);
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: "Error fetching unread count", error });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const updated = await notificationService.markAsRead(
      req.params.id,
      req.params.userId
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating notification", error });
  }
};

export const markAllAsRead = async (req, res) => {
  try {
    await notificationService.markAllAsRead(req.params.userId);
    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Error updating notifications", error });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    await notificationService.deleteNotification(req.params.id, req.params.userId);
    res.json({ message: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting notification", error });
  }
};

export const deleteAllNotifications = async (req, res) => {
  try {
    await notificationService.deleteAllNotifications(req.params.userId);
    res.json({ message: "All notifications deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting notifications", error });
  }
};
