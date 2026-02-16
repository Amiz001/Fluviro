import mongoose from "mongoose";
const { Schema } = mongoose;

const WaterMeterSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  meterName: {
    type: String,
    required: true,
    default: "Home Meter",
  },
  location: {
    locationName: { type: String, required: true },
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
  },
  status: {
    type: String,
    required: false,
  },
});

const WaterMeter = mongoose.model("WaterMeter", WaterMeterSchema);
export default WaterMeter;
