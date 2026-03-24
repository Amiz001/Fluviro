import mongoose from "mongoose";

const waterMeterSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    meterName: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      locationName: {
        type: String,
        default: null,
      },
      lat: {
        type: Number,
        default: null,
      },
      lon: {
        type: Number,
        default: null,
      },
    },
  },
  { timestamps: true }
);

waterMeterSchema.index({ userId: 1, meterName: 1 }, { unique: true });

const WaterMeter = mongoose.model("WaterMeter", waterMeterSchema);

export default WaterMeter;
