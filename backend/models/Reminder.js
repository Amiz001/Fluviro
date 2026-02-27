import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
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

    scheduledTime: {
      type: String,
      required: true,
    },

    day: {
      type: String,
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      required: true,
    },

    meterName: { type: String, default: null },
    meterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WaterMeter",
      default: null,
    },
    location: {
      lat: { type: Number, default: null },
      lon: { type: Number, default: null },
      locationName: { type: String, default: null },
    },
  },
  { timestamps: true },
);
const Reminder = mongoose.model("Reminder", reminderSchema);
export default Reminder;
