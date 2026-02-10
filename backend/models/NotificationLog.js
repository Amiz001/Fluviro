const mongoose = require("mongoose");

const notificationLogSchema = new mongoose.Schema(
  {
    reminderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reminder",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    sentAt: {
      type: Date,
      default: Date.now,
    },
    deliveryStatus: {
      type: String,
      enum: ["pending", "sent", "failed", "delivered"],
      default: "pending",
    },
    userAction: {
      type: String,
      enum: ["viewed", "dismissed", "ignored", "pending"],
      default: "pending",
    },
    weatherConditionAtSend: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

notificationLogSchema.index({ userId: 1, sentAt: -1 });

module.exports = mongoose.model("NotificationLog", notificationLogSchema);
