import mongoose from "mongoose";

const ActivitySchema = new mongoose.Schema(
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
    methods: [
      {
        method_code: { type: String, required: true },
        label: { type: String, required: true },
        water_quantity: { type: Number, required: true },
      },
    ],
    pollution_base_score: {
      type: Number,
      required: true,
    },
    reusability_status: {
      type: String,
      enum: ["reusable", "partially_reusable", "not_reusable"],
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Activity", ActivitySchema);
