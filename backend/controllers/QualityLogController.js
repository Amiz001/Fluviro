import WaterQualityLog from "../models/WaterQualityLog.js";
import mongoose from "mongoose";

// Get all water quality logs for a user
export const getUserWaterQualityLogs = async (req, res) => {
  try {
    const { userId } = req.params;

    const logs = await WaterQualityLog.find({userId: userId})
      .sort({ date: -1 })
      .populate("userId");

    if (!logs.length) {
      return res.status(404).json({ 
        message: "No water quality logs found for this user"
      });
    }

    res.status(200).json(logs);
  } catch (error) {
    console.error("Error fetching water quality logs:", error);
    res.status(500).json({ message: `Error fetching water quality logs: ${error}` });
  }
};

// Get single water quality log by ID
export const getWaterQualityLogById = async (req, res) => {
  try {
    const { id } = req.params;

    const log = await WaterQualityLog.findById(id).populate("userId");

    if (!log) {
      return res.status(404).json({ message: "Water quality log not found" });
    }

    res.status(200).json({ log });
  } catch (error) {
    console.error("Error fetching water quality log:", error);
    res.status(500).json({ message: `Error fetching water quality log: ${error}` });
  }
};

// Get latest water quality log for a user
export const getLatestWaterQualityLog = async (req, res) => {
  try {
    const { userId } = req.params;

    const log = await WaterQualityLog.findOne({ userId })
      .sort({ date: -1 })
      .populate("userId");

    if (!log) {
      return res.status(404).json({ 
        message: "No water quality logs found for this user",
        data: null 
      });
    }

    res.status(200).json({ log });
  } catch (error) {
    console.error("Error fetching latest water quality log:", error);
    res.status(500).json({ message: `Error fetching latest water quality log: ${error}` });
  }
};