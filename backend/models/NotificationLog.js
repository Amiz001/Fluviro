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
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    sentAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    deliveryStatus: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "sent",
    },

    weatherConditionAtSend: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// 🔥 Automatically set expiresAt = sentAt + 24 hours
notificationLogSchema.pre("save", function (next) {
  if (!this.expiresAt) {
    this.expiresAt = new Date(this.sentAt.getTime() + 24 * 60 * 60 * 1000);
  }
  next();
});

// 🔥 TTL index for auto deletion
notificationLogSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// 🔥 Optimized history query index
notificationLogSchema.index({ userId: 1, sentAt: -1 });

export default mongoose.model("NotificationLog", notificationLogSchema);
