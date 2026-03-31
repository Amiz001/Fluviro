import WaterMeter from "../models/WaterMeter.js";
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
    const waterMeters = await WaterMeter.find({});
    res.status(200).json({ waterMeters });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error while fetching all water meters " + error });
  }
};
