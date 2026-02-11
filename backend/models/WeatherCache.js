import mongoose from "mongoose";

const weatherCacheSchema = new mongoose.Schema(
  {
    location: {
      type: String,
      required: true,
      index: true, // Fast location search
      trim: true,
    },

    temperature: {
      type: Number,
      min: -100,
      max: 100,
    },

    humidity: {
      type: Number,
      min: 0,
      max: 100,
    },

    weatherCondition: {
      type: String,
      trim: true,
    },

    rainfallProbability: {
      type: Number,
      min: 0,
      max: 100,
    },

    // Stores full forecast object (with intervals array etc.)
    forecastData: {
      type: mongoose.Schema.Types.Mixed, // Better than Object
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

// ✅ TTL index — auto delete when expiresAt is reached
weatherCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// ✅ Compound index for efficient lookup
weatherCacheSchema.index({ location: 1, expiresAt: 1 });

const WeatherCache = mongoose.model("WeatherCache", weatherCacheSchema);

export default WeatherCache;
