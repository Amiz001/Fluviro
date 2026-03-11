import MeterReading from "../models/MeterReading.js";
import WaterMeter from "../models/WaterMeter.js";
import { checkLimit } from "../utils/usageUtil.js";

//Adding new meter readings
export const addReading = async (req, res) => {
  try {
    const { userId, meterName, timeStamp, reading } = req.body;

    const frequentReadings = await MeterReading.findOne({
      meterName: meterName,
      timeStamp: timeStamp,
    });

    //User can't enter meter reading too frequently
    if (frequentReadings) {
      console.log("A record with the same timestamp already exists\n");
      return res.status(400).json({
        message:
          "Duplicate reading detected. A record with the same timestamp already exists",
      });
    }

    //To find whether the given meter exists
    const existingWaterMeter = await WaterMeter.findOne({
      userId: userId,
      meterName: meterName,
    });

    if (!existingWaterMeter) {
      return res.status(404).json({ message: "Water meter not found" });
    }

    const newReading = new MeterReading({
      userId,
      meterName,
      timeStamp,
      reading: Number(reading),
      location: existingWaterMeter.location,
    });

    await newReading.save();
    //checking if the water usage is exeeded the limit
    const limitExceeded = await checkLimit(meterName, userId);
    if (limitExceeded) {
      return res.status(400).json({
        message: "Usage limit exceeded for the given meter",
      });
    }

    res.status(200).json({ message: "New reading added successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error while adding new meter reading " + error });
  }
};

//Loading all meter readings
export const loadReadings = async (req, res) => {

  console.log("Loading all meter readings\n");
  try {
    const readings = await MeterReading.find({});
    console.log("All meter readings retreived");
    return res.status(200).json(readings);
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
};

//Deleting a meter reading
export const removeReading = async (req, res) => {
  try {
    const readingId = req.params.id;

    if (!readingId) {
      console.log("Reading ID not provided\n");
      return res.status(400).json({ message: "Reading ID not found" });
    }

    const deletedReading = await MeterReading.findByIdAndDelete(readingId);

    if (!deletedReading) {
      return res
        .status(404)
        .json({ message: "Meter reading not found for the given ID" });
    }

    res.status(200).json({ message: "Meter reading removed" });
    console.log("Metere reading removed\n");
  } catch (error) {
    res.status(500).json({ message: "Error while deleting meter reading" });
  }
};

//Updating meter data
export const updateReading = async (req, res) => {
  try {
    const userId = req.params.id;
    const { oldMeterName, newMeterName, timeStamp, ...updates } = req.body;

    // Ensure the old meterName is provided to find the correct reading
    if (!oldMeterName || !timeStamp) {
      return res.status(400).json({
        message: "Current meterName and timestamp are required to identify the reading",
      });
    }

    // If newMeterName is provided, include it in updates
    if (newMeterName) {
      updates.meterName = newMeterName;
    }

    // Find and update the reading
    const updatedReading = await MeterReading.findOneAndUpdate(
      { userId, meterName: oldMeterName, timeStamp }, // filter by userId + old meter name + timestamp
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!updatedReading) {
      return res.status(404).json({ message: "Meter reading not found" });
    }

    res
      .status(200)
      .json({ message: "Meter reading updated", meter: updatedReading });
  } catch (error) {
    console.error("Error updating meter reading:", error);
    res
      .status(500)
      .json({ message: "Error while updating meter reading value", error });
  }
};

//Summary of the meter readings
export const getSummary = async (req, res) => {
  try {
    const userId = req.params.id;
    const { summaryBy, date, week, month, year, meterName } = req.query;

    switch (summaryBy) {
      case "day":
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        const dayReadings = await MeterReading.find({
          userId: userId,
          meterName: meterName,
          timeStamp: { $gte: dayStart, $lte: dayEnd },
        });

        console.log("\nReadings for day " + date + ": " + dayReadings);
        return res.status(200).json({ readings: dayReadings });

      case "week":
        const weekStart = new Date(year, month - 1, (week - 1) * 7 + 1);
        const weekEnd = new Date(year, month - 1, week * 7);

        const lastDay = new Date(year, month, 0).getDate();
        if (weekEnd.getDate() > lastDay) weekEnd.setDate(lastDay);

        weekStart.setHours(0, 0, 0, 0);
        weekEnd.setHours(23, 59, 59, 999);

        const weekReadings = await MeterReading.find({
          userId: userId,
          meterName: meterName,
          timeStamp: { $gte: weekStart, $lte: weekEnd },
        });

        console.log("\nReadings for the week " + week + ": " + weekReadings);
        return res.status(200).json({ readings: weekReadings });

      case "month":
        const monthReadings = await MeterReading.find({
          userId: userId,
          meterName: meterName,
          timeStamp: {
            $gte: new Date(year, month - 1, 1),
            $lt: new Date(year, month, 1),
          },
        });

        console.log("\nReadings for the month " + month + ": " + monthReadings);
        return res.status(200).json({ readings: monthReadings });
    }
  } catch (error) {
    res.status(500).json({ message: error });
  }
};

//Calculating water consumption between a time period
export const getUsage = async (req, res) => {
  try {
    const userId = req.params.id;
    const { start, end, meterName } = req.body;

    const startTime = new Date(start);
    const endTime = new Date(end);

    //Gets only the meter reading that is between start and end times
    const records = await MeterReading.find({
      userId: userId,
      meterName: meterName,
      timeStamp: { $gte: startTime, $lte: endTime },
    });

    console.log("Water usage records for the given range : " + records);

    //Gets the last and the first meter readings from the retreived data and gets the used water units
    const lastReading = records[records.length - 1].reading;
    const firstReading = records[0].reading;

    const waterUsage = lastReading - firstReading;

    console.log("Water usage in cubic meter : " + waterUsage);

    return res.status(200).json({ usage: waterUsage, records });
  } catch (error) {
    res.status(500).json({ message: error });
  }
};

//Getting meter location and storing the lat and lon
export const getMeterLocation = async (req, res) => {
  try {
    const userId = req.params.id;
    const { locationString } = req.body;

    const meterCordinates = await MeterReading.find({
      location: locationString,
    });

    if (!meterCordinates) {
      //Get the cordinates using the API
    } else {
      res.status(200).json({ cordinates: meterCordinates });
    }

    console.log("Location given : " + locationString);
  } catch (error) {
    res.status(500).json({ message: error });
  }
};
