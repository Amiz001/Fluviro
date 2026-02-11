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
    // Used when reminderType is "weather_based"
    triggerCondition: {
      type: String,
      enum: ["rainy", "sunny", "cloudy", "high_temperature"],
    },
    // Used when triggerCondition is "high_temperature" (e.g. 35 means "above 35°C")
    temperatureThreshold: {
      type: Number,
      min: -50,
      max: 60,
    },
    // Used when reminderType is "scheduled" — format: "HH:MM"
    scheduledTime: {
      type: String,
    },
    // Which days to repeat — empty array means every day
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
      type: Boolean,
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

reminderSchema.index({ userId: 1, isActive: 1 });
reminderSchema.index({ reminderType: 1, isActive: 1 });

export default mongoose.model("Reminder", reminderSchema);
