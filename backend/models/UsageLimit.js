import mongoose, { mongo } from "mongoose";
const { Schema } = mongoose;

const UsageLimitSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  meterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "WaterMeter",
    required: true,
  },
  limit: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["Below", "Exceeded"],
    default: "Below",
  },
});

const UsageLimit = mongoose.model("UsageLimit", UsageLimitSchema);
export default UsageLimit;
