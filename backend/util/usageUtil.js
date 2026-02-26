import MeterReading from "../models/MeterReading.js";
import UsageLimit from "../models/UsageLimit.js";
import WaterMeter from "../models/WaterMeter.js";

export const checkLimit = async (meterName, userId) => {
  try {
    //Getting the meter details for the given user and meter name
    const meter = await WaterMeter.findOne({
      meterName: meterName,
      userId: userId,
    });
    if (!meter) {
      console.log("Meter not found for the given name and user ID");
      throw new Error("Meter not found");
    }

    //Getting the usage limit givne by the user for the given meter
    const usageLimit = await UsageLimit.findOne({
      userId: userId,
      meterId: meter._id,
    });

    if (!usageLimit) {
      console.log("Usage limit not found for the given meter and user ID");
      throw new Error("Usage limit not found");
    }

    //Get the current usage for the current day and compare it with the limit
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const currentUsage = await MeterReading.aggregate([
      {
        $match: {
          meterName: meter.meterName,
          timeStamp: {
            $gte: today,
            $lt: tomorrow,
          },
        },
      },
      {
        $group: {
          _id: null,
          totalUsage: { $sum: "$reading" },
        },
      },
    ]);

    const usage = currentUsage.length > 0 ? currentUsage[0].totalUsage : 0;

    console.log("Current usage : " + usage + " Limit : " + usageLimit.limit);

    if (usage > usageLimit.limit) {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    console.error("Error while checking usage limit : " + error);
    throw error;
  }
};
