import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reminderType: {
      type: String,
      enum: ["weather_based", "scheduled", "custom"],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    triggerCondition: {
      type: String,
      enum: ["rainy", "sunny", "cloudy", "hot", "specific_time"],
    },
    scheduledTime: {
      type: String,
    },
    repeatDays: {
      type: [String],
      enum: [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ],
      default: [],
    },
    isActive: {
      type: Boolean, //if reminder act or disab
      default: true,
    },
    lastTriggeredAt: {
      type: Date,
    },
    triggerCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);


reminderSchema.index({ userId: 1, isActive: 1 });//make the compound index for uid and isactive
reminderSchema.index({ reminderType: 1, isActive: 1 });

export default mongoose.model("Reminder", reminderSchema);