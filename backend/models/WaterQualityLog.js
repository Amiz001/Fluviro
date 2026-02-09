import { Schema } from "mongoose";

const WaterQualityLogSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    source_water_quality: {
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
      default: "moderate",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WaterQualityLog", WaterQualityLogSchema);
