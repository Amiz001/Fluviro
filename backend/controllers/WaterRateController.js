import WaterRate from "../models/WaterRate.js";

export const addRate = async (req, res) => {
  try {
    const { minUnit, maxUnit, rate, serviceCharge } = req.body;

    const min = Number(minUnit);
    const max = Number(maxUnit);
    const unitRate = Number(rate);
    const charge = Number(serviceCharge);

    if (
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      !Number.isFinite(unitRate) ||
      !Number.isFinite(charge)
    ) {
      return res.status(400).json({ message: "Invalid rate tier values" });
    }

    if (min < 0 || max <= min || unitRate < 0 || charge < 0) {
      return res.status(400).json({
        message: "Invalid tier range or charge values",
      });
    }

    const newRate = new WaterRate({
      minUnit: min,
      maxUnit: max,
      rate: unitRate,
      serviceCharge: charge,
    });

    await newRate.save();
    res.status(200).json({ message: "New rate added successfully", waterRate: newRate });
  } catch (error) {
    res.status(500).json({ message: error });
  }
};

//Get all water rates
export const getWaterRate = async (req, res) => {
  try {
    const waterRates = await WaterRate.find().sort({ minUnit: 1 });
    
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

//Update existing water rate tier
export const updateRate = async (req, res) => {
  try {
    const { rateId } = req.params;
    const { minUnit, maxUnit, rate, serviceCharge } = req.body;

    const updates = {};

    if (minUnit !== undefined) updates.minUnit = Number(minUnit);
    if (maxUnit !== undefined) updates.maxUnit = Number(maxUnit);
    if (rate !== undefined) updates.rate = Number(rate);
    if (serviceCharge !== undefined) updates.serviceCharge = Number(serviceCharge);

    const invalidValue = Object.values(updates).some((v) => !Number.isFinite(v));
    if (invalidValue) {
      return res.status(400).json({ message: "Invalid numeric values in update payload" });
    }

    if (
      (updates.minUnit !== undefined && updates.minUnit < 0) ||
      (updates.rate !== undefined && updates.rate < 0) ||
      (updates.serviceCharge !== undefined && updates.serviceCharge < 0)
    ) {
      return res.status(400).json({ message: "Values cannot be negative" });
    }

    const existing = await WaterRate.findById(rateId);
    if (!existing) {
      return res.status(404).json({ message: "Water rate tier not found" });
    }

    const resolvedMin = updates.minUnit ?? existing.minUnit;
    const resolvedMax = updates.maxUnit ?? existing.maxUnit;
    if (resolvedMax <= resolvedMin) {
      return res.status(400).json({ message: "maxUnit must be greater than minUnit" });
    }

    const updatedRate = await WaterRate.findByIdAndUpdate(rateId, updates, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      message: "Water rate updated successfully",
      waterRate: updatedRate,
    });
  } catch (error) {
    return res.status(500).json({ message: "Error while updating water rate" });
  }
};
