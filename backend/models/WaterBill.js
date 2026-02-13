import mongoose from "mongoose";
const { Schema } = mongoose;

const WaterBillSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  meterName: {
    type: String,
    required: true,
  },
  month: {
    type: Number,
    required: true,
  },
  year: {
    type: Number,
    required: true,
  },
  startingUnits: {
    type: Number,
    required: true,
  },
  endingUnits: {
    type: Number,
    required: true,
  },
  totalUnits: {
    type: Number,
    required: true,
  },
  serviceCharge: {
    type: Number,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
});

const WaterBill = mongoose.model("WaterBill", WaterBillSchema);
export default WaterBill;
