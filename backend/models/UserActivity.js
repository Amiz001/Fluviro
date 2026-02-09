import { Schema } from "mongoose";

const UserActivitySchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    activityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity",
      required: true,
    },
    quantity_used: {
      type: Number,
      required: true,
    },
    uses_detergent: {
      type: Boolean,
      default: false,
    },
    pollution_impact: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserActivity", UserActivitySchema);
