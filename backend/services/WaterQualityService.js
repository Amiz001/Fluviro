import UserActivity from "../models/UserActivity.js";
import WaterQualityLog from "../models/WaterQualityLog.js";

export const updateDailyWaterQuality = async (userId) => {
  try {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const activities = await UserActivity.find({
      userId,
      date: { $gte: today, $lt: tomorrow },
    }).populate("activityId");

    console.log("length is " + activities.length);

    if (activities.length === 0) return;

    //water usage summary calculation
    let total_water_used = 0;
    let reusable_water = 0;
    let total_pollution = 0;

    activities.forEach((log) => {
      total_water_used += log.water_used;
      total_pollution += log.pollution_impact;

      if (
        log.activityId.reusability_status === "reusable" ||
        log.activityId.reusability_status === "partially_reusable"
      ) {
        reusable_water += log.water_used;
      }
    });

    const non_reusable_water = total_water_used - reusable_water;

    //water quality calculation
    const source_quality = 8;

    const pollution_impact = total_pollution / 10;
    const reuse_bonus = reusable_water / 100;

    let household_quality =
      source_quality - pollution_impact + reuse_bonus;

    household_quality = Math.max(0, Math.min(10, household_quality));

    //setting status based on water quality
    let status = "moderate";

    if (household_quality >= 7) status = "good";
    else if (household_quality < 4) status = "poor";


    await WaterQualityLog.findOneAndUpdate(
      { userId, date: today },
      {
        userId,
        date: today,
        source_water_quality: source_quality,
        total_water_used,
        reusable_water,
        non_reusable_water,
        total_activity_impact: total_pollution,
        household_water_quality: Math.round(household_quality * 10) / 10,
        status,
      },
      { upsert: true, new: true }
    );
  } catch (error) {
    console.error("Error updating daily water quality:", error);
  }
};
