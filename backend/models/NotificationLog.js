import mongoose from "mongoose";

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
      enum: ["pending", "sent", "failed"],
      default: "sent",
    },
    // Weather condition at the time this notification was sent (null for scheduled)
    weatherConditionAtSend: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

notificationLogSchema.index({ userId: 1, sentAt: -1 });

export default mongoose.model("NotificationLog", notificationLogSchema);
