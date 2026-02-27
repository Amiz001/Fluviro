import Activity from "../models/Activity.js";

// GET METHODS

export const getActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        message: "Activity not found",
      });
    }

    res.status(200).json(activity);
  } catch (error) {
    console.error("Error while fetching activity:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getAllActivities = async (req, res) => {
  try {
    const activities = await Activity.find();

    if (activities.length === 0) {
      return res.status(404).json({
        message: "No activities found",
      });
    }

    res.status(200).json(activities);
  } catch (error) {
    console.error("Error while fetching activities:", error);
    res.status(500).json({ message: error.message });
  }
};

// POST METHODS

export const createActivity = async (req, res) => {
  const {
    name,
    category,
    methods,
    pollution_base_score,
    reusability_status,
  } = req.body;

  try {
    if (!name || !category || !methods || methods.length === 0) {
      return res.status(400).json({
        message: "Name, category and at least one method are required",
      });
    }

    const existingActivity = await Activity.findOne({ name });

    if (existingActivity) {
      return res.status(400).json({
        message: "Activity already exists",
      });
    }

    const newActivity = await Activity.create({
      name,
      category,
      methods,
      pollution_base_score,
      reusability_status,
    });

    res.status(201).json({
      message: "Activity created successfully",
      data: newActivity,
    });
  } catch (error) {
    console.error("Error while creating activity:", error);
    res.status(500).json({ message: error.message });
  }
};

// PUT METHODS

export const updateActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      category,
      methods,
      pollution_base_score,
      reusability_status,
    } = req.body;

    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        message: "Activity not found",
      });
    }

    const duplicateName = await Activity.findOne({
      name,
      _id: { $ne: id },
    });

    if (duplicateName) {
      return res.status(400).json({
        message: "Another activity with this name already exists",
      });
    }

    const updatedActivity = await Activity.findByIdAndUpdate(
      id,
      {
        name,
        category,
        methods,
        pollution_base_score,
        reusability_status,
      },
      { new: true }
    );

    res.status(200).json({
      message: "Activity updated successfully",
      data: updatedActivity,
    });
  } catch (error) {
    console.error("Error while updating activity:", error);
    res.status(500).json({ message: error.message });
  }
};

// DELETE METHODS 

export const deleteActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        message: "Activity not found",
      });
    }

    await Activity.findByIdAndDelete(id);

    res.status(200).json({
      message: "Activity deleted successfully",
    });
  } catch (error) {
    console.error("Error while deleting activity:", error);
    res.status(500).json({ message: error.message });
  }
};
