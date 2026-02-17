import mongoose from "mongoose";

const UserActivitySchema = new mongoose.Schema(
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
    water_used: {
      type: Number,
    },
    method_code: {
      type: String,
      default: null,
    },
    is_custom: {
      type: Boolean,
      default: false,
    },
    uses_detergent: {
      type: Boolean,
      default: false,
    },
    pollution_impact: {
      type: Number,
      required: true,
    },
    /*ecoFriendly_alternative: {
      type: String,
      default: null,
    },*/

    ecoFriendly_alternative: {
      suggestion: { type: String, default: "Generating..."},
      explanation: { type: String },
    },

    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("UserActivity", UserActivitySchema);
