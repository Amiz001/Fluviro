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
    date: {
      type: String,       
      required: true,
    },
    time: {
      type: String,      
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      default: null,
    },
    notifyEmail: {
      type: Boolean,
      default: false,
    },
    notifyNotification: {
      type: Boolean,
      default: false,
    },
    meterName: {
      type: String,
      trim: true,
      default: null,
    },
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