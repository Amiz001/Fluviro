import mongoose from "mongoose";
import Notification from "../models/Notification.js";
import * as notificationService from "../services/NotificationService.js";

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
