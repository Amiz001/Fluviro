import mongoose from "mongoose";
const { Schema } = mongoose;

const MeterReadingSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  //A user can have mutilple meters
  meterName: {
    type: String,
    required: true,
    default: "Home Meter",
  },
  timeStamp: {
    type: Date,
    required: true,
    default: Date.now,
  },
  reading: {
    type: Number,
    required: true,
  },
});

const MeterReading = mongoose.model("MeterReading", MeterReadingSchema);
export default MeterReading;
