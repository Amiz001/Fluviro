import MeterReading from "../models/MeterReading.js";

//Adding new meter readings
export const addReading = async (req, res) => {
  try {
    const { userId, meterName, timeStamp, reading, location } = req.body;

    const frequentReadings = await MeterReading.findOne({
      meterName: meterName,
      timeStamp: timeStamp,
    });

    if (frequentReadings) {
      console.log("A record with the same timestamp already exists\n");
      return res.status(400).json({
        message:
          "Duplicate reading detected. A record with the same timestamp already exists",
      });
    }

    const newReading = new MeterReading({
      userId,
      meterName,
      timeStamp,
      reading: Number(reading),
      location,
    });

    await newReading.save();
    res.status(200).json({ message: "New reading added successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//Loading all meter readings
export const loadReadings = async (req, res) => {
  try {
    const readings = await MeterReading.find({});
    res.status(200).json(readings);

    console.log("All meter readings retreived \n");
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

//Dleleting a meter reading
export const removeReading = async (req, res) => {
  try {
    const readingId = req.params.id;

    if (!readingId) {
      console.log("Reading ID not provided\n");
      return res.status(400).json({ message: "Reading ID not found" });
    }

    const deletedReading = await MeterReading.findByIdAndDelete(readingId);

    if (!deletedReading) {
      return res
        .status(404)
        .json({ message: "Meter reading not found for the given ID" });
    }

    res.status(200).json({ message: "Meter reading removed" });
    console.log("Metere reading removed\n");
  } catch (error) {
    res.status(500).json({ message: "Error while deleting meter reading" });
  }
};

//Updating a meter reading
export const updateReading = async (req, res) => {
  try {
    const userId = req.params.id;

    const updates = req.body;

    const updatedReading = await MeterReading.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true },
    );

    res.status(200).json(updatedReading);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error while updating meter reading value" });
  }
};
