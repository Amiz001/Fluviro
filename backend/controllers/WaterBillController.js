import MeterReading from "../models/MeterReading.js";
import WaterBill from "../models/WaterBill.js";
import WaterRate from "../models/WaterRate.js";

//Calculating the water bill per month
export const calcBill = async (req, res) => {
  try {
    const userId = req.params.id;
    const { date, meterName } = req.body;

    const inputDate = new Date(date);
    const inputYear = inputDate.getFullYear();
    const inputMonth = inputDate.getMonth();

    const start = new Date(inputYear, inputMonth, 1, 0, 0, 0, 0);
    const end = new Date(inputYear, inputMonth + 1, 1, 0, 0, 0, 0);

    //In here the model should be changed to monthly Bill
    const monthlyBill = await WaterBill.findOne({
      userId: userId,
      month: inputMonth + 1,
      meterName: meterName,
    });

    if (!monthlyBill) {
      console.log("\nA monthly bill was not found in the DB...");
      console.log("\nCalculation started...");

      const records = await MeterReading.find({
        userId: userId,
        meterName: meterName,
        timeStamp: { $gte: start, $lt: end },
      });

      const lastReading = records[records.length - 1].reading;
      const firstReading = records[0].reading;

      const waterUsage = lastReading - firstReading;

      console.log("Water Usage: " + waterUsage + " units");

      //Water bill calculation logic begins here
      const waterRate = await WaterRate.findOne({
        minUnit: { $lte: waterUsage },
        maxUnit: { $gte: waterUsage },
      });

      const bill = waterRate.serviceCharge + waterUsage * waterRate.rate;

      console.log("\nWater Bill: " + bill);

      //Saving the calculated bill to the DB
      const newBill = new WaterBill({
        userId: userId,
        meterName: meterName,
        month: inputMonth + 1,
        year: inputYear,
        startingUnits: firstReading,
        endingUnits: lastReading,
        totalUnits: waterUsage,
        serviceCharge: waterRate.serviceCharge,
        amount: bill,
      });

      await newBill.save();

      res.status(200).json({
        waterBill: bill,
        startingUnits: firstReading,
        endingUnits: lastReading,
        totalUnits: waterUsage,
        serviceCharge: waterRate.serviceCharge,
        message: "Water bill calculated successfully",
      });
    } else {
      console.log("\nExisting bill returned...");
      res.status(200).json({ ExistingBill: monthlyBill }); //Returning the current existing bill in DB
    }
  } catch (error) {
    res.status(500).json({ message: "Error while calculating the Water bill" });
  }
};
