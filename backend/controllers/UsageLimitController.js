import UsageLimit from "../models/UsageLimit.js";

//Adding a new usage limit
export const addLimit = async (req, res) => {
  try {
    const userId = req.params.id;
    const { limit, meterId } = req.body;

    const existingLimit = await UsageLimit.findOne({
      userId: userId,
      meterId: meterId,
    });

    if (existingLimit) {
      return res
        .status(400)
        .json({ message: "Limit for this meter is already set" });
    }

    const newLimit = new UsageLimit({
      userId,
      meterId,
      limit,
    });

    await newLimit.save();
    res.status(200).json({ message: "New limit set successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error while adding new usage limit : " + error });
  }
};

//Update usage limit
export const updateLimit = async (req, res) => {
  try {
    const userId = req.params.id;
    const { limit, meterId } = req.body;

    const existingLimit = await UsageLimit.findOne({
      userId: userId,
      meterId: meterId,
    });

    if (!existingLimit) {
      return res.status(404).json({ message: "Usage limit not found" });
    }

    const updatedLimit = await UsageLimit.findOneAndUpdate(
      { userId: userId, meterId: meterId },
      { $set: { limit } },
      { new: true, runValidators: true },
    );

    if (!updatedLimit) {
      return res.status(404).json({ message: "Usage limit not updated" });
    }

    res.status(200).json({ message: "Usage limit updated successfully", data: updatedLimit });

  } catch (error) {
    res
      .status(500)
      .json({ message: "Error while updating usage limit : " + error });
  }
};


