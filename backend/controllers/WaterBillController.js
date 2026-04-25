import MeterReading from "../models/MeterReading.js";
import WaterBill from "../models/WaterBill.js";
import WaterRate from "../models/WaterRate.js";

// Calculating the water bill per month
export const calcBill = async (req, res) => {
  try {
    const userId = req.params.id;
    const { date, meterName, recalculate } = req.body;

    let inputYear;
    let inputMonth;

    if (typeof date === "string") {
      const monthOnlyMatch = date.match(/^(\d{4})-(\d{2})$/);
      const fullDateMatch = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);

      if (monthOnlyMatch) {
        inputYear = Number(monthOnlyMatch[1]);
        inputMonth = Number(monthOnlyMatch[2]) - 1;
      } else if (fullDateMatch) {
        inputYear = Number(fullDateMatch[1]);
        inputMonth = Number(fullDateMatch[2]) - 1;
      }
    }

    if (inputYear === undefined || inputMonth === undefined) {
      const inputDate = new Date(date);
      if (Number.isNaN(inputDate.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }
      inputYear = inputDate.getFullYear();
      inputMonth = inputDate.getMonth();
    }

    const start = new Date(inputYear, inputMonth, 1, 0, 0, 0, 0);
    const end = new Date(inputYear, inputMonth + 1, 1, 0, 0, 0, 0);

    const records = await MeterReading.find({
      userId: userId,
      meterName: meterName,
      timeStamp: { $gte: start, $lt: end },
    }).sort({ timeStamp: 1 });

    if (records.length < 2) {
      return res.status(400).json({
        message: "Not enough meter readings found for the selected month",
      });
    }

    const firstReading = records[0].reading;
    const lastReading = records[records.length - 1].reading;
    const waterUsage = lastReading - firstReading;

    console.log(
      `\nFirst Reading: ${firstReading}, Last Reading: ${lastReading}, Usage: ${waterUsage}`,
    );

    // Checking for an existing bill in DB
    const monthlyBill = await WaterBill.findOne({
      userId: userId,
      month: inputMonth + 1,
      year: inputYear,
      meterName: meterName,
    });

    // Return existing bill
    if (
      monthlyBill &&
      !recalculate &&
      monthlyBill.startingUnits === firstReading &&
      monthlyBill.endingUnits === lastReading
    ) {
      console.log("\nExisting bill returned (readings match)...");
      return res.status(200).json({ ExistingBill: monthlyBill });
    }

    console.log(
      monthlyBill
        ? "\nStale bill detected, recalculating..."
        : "\nNo bill found, calculating...",
    );

    // Finding the matching water rate for the usage
    const waterRate = await WaterRate.findOne({
      minUnit: { $lte: waterUsage },
      maxUnit: { $gte: waterUsage },
    });

    if (!waterRate) {
      return res.status(400).json({
        message: "No water rate found for the calculated usage",
      });
    }

    const bill = waterRate.serviceCharge + waterUsage * waterRate.rate;
    console.log("\nWater Bill: " + bill);

    await WaterBill.findOneAndUpdate(
      {
        userId: userId,
        month: inputMonth + 1,
        year: inputYear,
        meterName: meterName,
      },
      {
        userId: userId,
        meterName: meterName,
        month: inputMonth + 1,
        year: inputYear,
        startingUnits: firstReading,
        endingUnits: lastReading,
        totalUnits: waterUsage,
        serviceCharge: waterRate.serviceCharge,
        amount: bill,
      },
      { upsert: true, new: true },
    );

    return res.status(200).json({
      waterBill: bill,
      startingUnits: firstReading,
      endingUnits: lastReading,
      totalUnits: waterUsage,
      serviceCharge: waterRate.serviceCharge,
      message: "Water bill calculated successfully",
    });
  } catch (error) {
    console.error("Bill calculation error:", error);
    res.status(500).json({ message: "Error while calculating the Water bill" });
  }
};
