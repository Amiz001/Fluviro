import WaterRate from "../models/WaterRate.js";

export const addRate = async (req, res) => {
  try {
    const { minUnit, maxUnit, rate, serviceCharge } = req.body;

    const newRate = new WaterRate({
      minUnit: minUnit,
      maxUnit: maxUnit,
      rate: rate,
      serviceCharge: serviceCharge,
    });

    await newRate.save();
    res.status(200).json({ message: "New rate added successfully" });
  } catch (error) {
    res.status(500).json({ message: error });
  }
};

//Get all water rates
export const getWaterRate = async (req, res) => {
  try {
    const waterRates = await WaterRate.find();
    
    if (!waterRates || waterRates.length === 0) {
      return res.status(404).json({ message: "No water rates found" });
    }

    res.status(200).json({
      message: "Water rates retrieved successfully",
      waterRates: waterRates,
    });
  } catch (error) {
    res.status(500).json({ message: "Error while retrieving water rates" });
  }
};
