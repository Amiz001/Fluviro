import WaterMeter from "../models/WaterMeter.js";
import User from "../models/User.js";
import { getGeoCode } from "../utils/geocode.js";

//Registering new meters
export const addMeter = async (req, res) => {
  try {
    const { userId, meterName, locationString } = req.body;

    console.log("Location String : " + locationString);

    const existingMeter = await WaterMeter.findOne({
      userId: userId,
      meterName: meterName,
    });

    if (existingMeter) {
      return res.status(400).json({
        message: "Water meter already exists",
      });
    }

    const geoLocation = await getGeoCode(locationString);

    console.log("Retreived geo locaiton : ", geoLocation);

    if (!geoLocation) {
      return res.status(404).json({ message: "Location not found" });
    }

    const newMeter = new WaterMeter({
      userId,
      meterName,
      location: {
        locationName: locationString,
        lat: geoLocation.lat,
        lon: geoLocation.lng || geoLocation.lon,
      },
    });

    await newMeter.save();
    res.status(200).json({ message: "New water meter added successfully" });
  } catch (error) {
    res.status(500).json({ message: error });
  }
};

//Retreive water meters
export const getMeters = async (req, res) => {
  try {
    const { userId } = req.params;
    const waterMeters = await WaterMeter.find({ userId: userId });
    res.status(200).json({ waterMeters });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error while fetching water meters " + error });
  }
};

//Retrieve all water meters in the system
export const getAllMeters = async (req, res) => {
  try {
    const { email = "" } = req.query;

    const filter = {};
    if (email.trim()) {
      const matchedUsers = await User.find(
        { email: { $regex: email.trim(), $options: "i" } },
        { _id: 1 }
      );

      const matchedUserIds = matchedUsers.map((user) => user._id);
      if (matchedUserIds.length === 0) {
        return res.status(200).json({ waterMeters: [] });
      }

      filter.userId = { $in: matchedUserIds };
    }

    const waterMeters = await WaterMeter.find(filter).populate(
      "userId",
      "email fname lname"
    );
    res.status(200).json({ waterMeters });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error while fetching all water meters " + error });
  }
};

//Updating water meter details
export const updateMeter = async (req, res) => {
  try {
    const { meterId } = req.params;
    const { meterName, locationString, status, userId } = req.body;

    const existingMeter = await WaterMeter.findById(meterId);
    if (!existingMeter) {
      return res.status(404).json({ message: "Water meter not found" });
    }

    if (meterName && meterName !== existingMeter.meterName) {
      const duplicateMeter = await WaterMeter.findOne({
        _id: { $ne: meterId },
        userId: userId || existingMeter.userId,
        meterName,
      });

      if (duplicateMeter) {
        return res.status(400).json({
          message: "Another water meter with this name already exists for user",
        });
      }

      existingMeter.meterName = meterName;
    }

    if (typeof status === "string") {
      existingMeter.status = status;
    }

    if (userId) {
      existingMeter.userId = userId;
    }

    if (locationString && locationString !== existingMeter.location.locationName) {
      const geoLocation = await getGeoCode(locationString);

      if (!geoLocation) {
        return res.status(404).json({ message: "Location not found" });
      }

      existingMeter.location = {
        locationName: locationString,
        lat: geoLocation.lat,
        lon: geoLocation.lng || geoLocation.lon,
      };
    }

    await existingMeter.save();

    const updatedMeter = await WaterMeter.findById(meterId).populate(
      "userId",
      "email fname lname"
    );

    res.status(200).json({
      message: "Water meter updated successfully",
      waterMeter: updatedMeter,
    });
  } catch (error) {
    res.status(500).json({ message: "Error while updating water meter " + error });
  }
};

//Deleting a water meter
export const deleteMeter = async (req, res) => {
  try {
    const { meterId } = req.params;

    const deletedMeter = await WaterMeter.findByIdAndDelete(meterId);
    if (!deletedMeter) {
      return res.status(404).json({ message: "Water meter not found" });
    }

    res.status(200).json({ message: "Water meter deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error while deleting water meter " + error });
  }
};
