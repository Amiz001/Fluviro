import MeterReading from "../models/MeterReading.js";
import WaterBill from "../models/WaterBill.js";
import WaterRate from "../models/WaterRate.js";

export const getBillSummary = async (userId) => {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const existingBill = await WaterBill.findOne({
    userId,
    month: currentMonth,
    year: currentYear,
  });

  if (existingBill) {
    return formatBill(existingBill);
  }

  const start = new Date(currentYear, currentMonth - 1, 1, 0, 0, 0, 0);
  const end = new Date(currentYear, currentMonth, 1, 0, 0, 0, 0);

  const records = await MeterReading.find({
    userId,
    timeStamp: { $gte: start, $lt: end },
  }).sort({ timeStamp: 1 });

  if (records.length < 2) {
    return {
      available: false,
      message: "Not enough meter readings for the current month yet",
    };
  }

  const firstReading = records[0].reading;
  const lastReading = records[records.length - 1].reading;
  const totalUnits = lastReading - firstReading;

  const waterRate = await WaterRate.findOne({
    minUnit: { $lte: totalUnits },
    maxUnit: { $gte: totalUnits },
  });

  if (!waterRate) {
    return {
      available: false,
      message: "No water rate found for current usage",
    };
  }

  const amount = waterRate.serviceCharge + totalUnits * waterRate.rate;

  return {
    available: true,
    month: currentMonth,
    year: currentYear,
    startingUnits: firstReading,
    endingUnits: lastReading,
    totalUnits,
    serviceCharge: waterRate.serviceCharge,
    amount: +amount.toFixed(2),
    status: "estimated",
  };
};

const formatBill = (bill) => ({
  available: true,
  month: bill.month,
  year: bill.year,
  startingUnits: bill.startingUnits,
  endingUnits: bill.endingUnits,
  totalUnits: bill.totalUnits,
  serviceCharge: bill.serviceCharge,
  amount: bill.amount,
  status: "confirmed",
});
