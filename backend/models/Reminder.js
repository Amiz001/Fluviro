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
      trim: true,
    },

    // Only required for weather_based reminders
    triggerCondition: {
      type: String,
      enum: ["rainy", "sunny", "cloudy", "high_temperature"],
      required: function () {
        return this.reminderType === "weather_based";
      },
    },

    // Only required when triggerCondition is high_temperature
    temperatureThreshold: {
      type: Number,
      min: -50,
      max: 60,
      required: function () {
        return (
          this.reminderType === "weather_based" &&
          this.triggerCondition === "high_temperature"
        );
      },
    },

    // Only required for scheduled reminders
    // In Reminder.js - MODIFY the scheduledTime field
    scheduledTime: {
      type: String,
      validate: {
        validator: function (v) {
          // Only validate if value exists
          if (!v) return true;
          return /^([01]\d|2[0-3]):([0-5]\d)$/.test(v);
        },
        message: "scheduledTime must be in HH:MM format",
      },
      required: function () {
        // Only required if type is scheduled AND value is provided
        return this.reminderType === "scheduled" && this.scheduledTime !== null;
      },
      default: null, // ✅ Add default null
    },

    repeatDays: {
      type: [
        {
          type: String,
          enum: [
            "monday",
            "tuesday",
            "wednesday",
            "thursday",
            "friday",
            "saturday",
            "sunday",
          ],
        },
      ],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    lastTriggeredAt: {
      type: Date,
      default: null,
    },

    triggerCount: {
      type: Number,
      default: 0,
    },

    // Used for both weather and scheduled reminders
    reminderTime: {
      type: Date,
      default: null,
    },
    lastRainWarningAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for performance
reminderSchema.index({ userId: 1, isActive: 1 });
reminderSchema.index({ reminderType: 1, isActive: 1 });

const Reminder = mongoose.model("Reminder", reminderSchema);

export default Reminder;
