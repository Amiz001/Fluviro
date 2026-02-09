//This is a sample controller file to demonstrate the structure and style of controller functions.

export const createTeam = async (req, res) => {
  try {
    const { userId } = req.body;

    const existingTeam = await Team.findOne({ leader: userId });

    if (existingTeam) {
      return res.status(400).json({
        message: "A team already exists for this user",
      });
    }
    const newTeam = new Team({
      leader: userId,
      members: [userId],
    });
    await newTeam.save();
    res.json("New team registered successfully");
  } catch (error) {
    res.status(500).json({ message: error.message });
    console.error("Error while registering the team", error);
  }
};