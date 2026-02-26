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
