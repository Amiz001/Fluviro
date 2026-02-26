import mongoose from "mongoose";

const WaterQualityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: Date, //we should remove time and store only date here
      required: true,
    },

    source_water_quality: {
      type: Number,
      default: 8,
    },

    total_water_used: {
      type: Number,
      required: true,
    },

    reusable_water: {
      type: Number,
      required: true,
    },

    non_reusable_water: {
      type: Number,
      required: true,
    },

    total_activity_impact: {
      type: Number,
      required: true,
    },

    household_water_quality: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["good", "moderate", "poor"],
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("WaterQualityLog", WaterQualityLogSchema);
