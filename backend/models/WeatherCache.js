const mongoose = require("mongoose");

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

// TTL index - automatically delete expired documents
weatherCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("WeatherCache", weatherCacheSchema);
