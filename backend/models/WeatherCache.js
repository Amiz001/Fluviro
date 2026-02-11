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
    // Stores full forecast result object (null for current weather entries)
    forecastData: {
      type: Object,
      default: null,
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
    },
    // MongoDB TTL index: document is automatically deleted after this time
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// MongoDB automatically deletes documents when expiresAt is reached
weatherCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("WeatherCache", weatherCacheSchema);
