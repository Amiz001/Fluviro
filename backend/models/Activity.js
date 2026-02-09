import { Schema } from "mongoose";

const ActivitySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["cleaning", "kitchen", "outdoor", "personal"],
      required: true,
    },
    average_water_quantity: {
      type: Number,
      required: true,
    },
    pollution_score: {
      type: Number,
      required: true,
    },
    ecoFriendly_alternative: {
      type: String,
      default: null,
    },
    uses_detergent: {
      type: Boolean,
      default: false,
    },
    reusability_status: {
      type: String,
      enum: ["reusable", "partially_reusable", "not_reusable"],
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Activity", ActivitySchema);
