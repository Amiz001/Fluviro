import UserActivity from "../models/UserActivity.js";
import Activity from "../models/Activity.js";
import {calculatePollution} from "../utils/pollutionCalculator.js";
import {generateWaterSuggestion} from '../services/AiSuggestionService.js'
import {updateDailyWaterQuality} from '../services/WaterQualityService.js'

// GET METHODS

export const getAllUserActivities = async (req, res) => {
  try {
    const userActivities = await UserActivity.find()
      .populate("userId")
      .populate("activityId")
      .lean();

    if (userActivities.length === 0) {
      return res.status(200).json({
        message: "No user activities found",
      });
    }

    res.status(200).json(userActivities);
  } catch (error) {
    console.error("Error while getting user activities:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getAllUserActivitiesById = async (req, res) => {
  try {

    const { id } = req.params;

    const userActivities = await UserActivity.find({userId: id})
      .populate("activityId")
      .sort({ createdAt: -1 })
      .lean()
      
    if (userActivities.length === 0) {
      return res.status(200).json({
        message: "No user activities found",
      });
    }

    res.status(200).json(userActivities);
  } catch (error) {
    console.error("Error while getting user activities:", error);
    res.status(500).json({ message: error.message });
  }
};

// POST METHODS

export const createUserActivity = async (req, res) => {
  try {
    const {
      userId,
      activityId,
      method_code,
      water_input,
      is_custom,
      uses_detergent,
      date,
    } = req.body;

    console.log(userId)

    let water_used;
    let method;

    const activity = await Activity.findOne({_id: activityId});

    if (is_custom) {
      water_used = water_input;
    } else {
    
      method = activity.methods.find(
        (m) => m.method_code === method_code
      );

      water_used = method.water_quantity;
    }

    //Calculate pollution_impact using external Util

    let pollution_impact = calculatePollution(activity.pollution_base_score, water_used, uses_detergent);

    const newUserActivity = await UserActivity.create({
      userId,
      activityId,
      water_used,
      method_code: is_custom ? null : method_code,
      is_custom,
      uses_detergent,
      pollution_impact,
      date,
    });

    res.status(201).json({
      message: "User activity created successfully",
      data: newUserActivity,
    });

    // Call services: Update Quality log & generate suggestion

    updateDailyWaterQuality(userId).catch(console.error);
    generateWaterSuggestion(newUserActivity._id, activity, method?.label || "Custom", water_used, pollution_impact, uses_detergent).catch(console.error);

  } catch (error) {
    console.error("Error while creating user activity:", error);
    res.status(500).json({ message: error.message });
  }
};

// PUT METHODS

export const updateUserActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      userId,
      activityId,
      method_code,
      water_input,
      is_custom,
      uses_detergent,
      date,
    } = req.body;

    const userActivity = await UserActivity.findById(id);

    if (!userActivity) {
      return res.status(404).json({
        message: "User activity not found",
      });
    }

    let water_used;
    let method;

    const activity = await Activity.findById(activityId);

    if (!activity) {
      return res.status(404).json({
        message: "Activity not found",
      });
    }

    if (is_custom) {
      water_used = water_input;
    } else {
      method = activity.methods.find(
        (m) => m.method_code === method_code
      );

      if (!method) {
        return res.status(400).json({
          message: "Invalid method code",
        });
      }

      water_used = method.water_quantity;
    }

    //Re-calculate pollution_impact
    const pollution_impact = calculatePollution(
      activity.pollution_base_score,
      water_used,
      uses_detergent
    );

    const updatedUserActivity = await UserActivity.findByIdAndUpdate(
      id,
      {
        userId,
        activityId,
        water_used,
        method_code: is_custom ? null : method_code,
        is_custom,
        uses_detergent,
        pollution_impact,
        date,
      },
      { new: true }
    );
    res.status(200).json({
      message: "User activity updated successfully",
      data: updatedUserActivity,
    });

    //Call services: Update Quality log & re-generate suggestion

    updateDailyWaterQuality(userId).catch(console.error);
    generateWaterSuggestion(updatedUserActivity._id, activity, method?.label || "Custom", water_used, pollution_impact, uses_detergent).catch(console.error);

  } catch (error) {
    console.error("Error while updating user activity:", error);
    res.status(500).json({ message: error.message });
  }
};

// DELETE METHODS

export const deleteUserActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const userActivity = await UserActivity.findById(id);

    if (!userActivity) {
      return res.status(404).json({
        message: "User activity not found",
      });
    }

    await UserActivity.findByIdAndDelete(id);

    res.status(200).json({
      message: "User activity deleted successfully",
    });

    //Update quality log
    updateDailyWaterQuality(userActivity.userId).catch(console.error);

  } catch (error) {
    console.error("Error while deleting user activity:", error);
    res.status(500).json({ message: error.message });
  }
};
