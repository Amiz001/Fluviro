import mongoose from "mongoose";

const weatherCacheSchema = new mongoose.Schema(
  {
    location: {
      type: String,
      required: true,
    },
    temperature: {
      type: Number,
    },
    humidity: {
      type: Number,
    },
    weatherCondition: {
      type: String,
    },
    rainfallProbability: {
      type: Number,
    },
  
    forecastData: {
      type: Object,
      default: null,
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);


weatherCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("WeatherCache", weatherCacheSchema);
