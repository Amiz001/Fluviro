//This is a sample route file for defining routes in an Express application.

import express from "express";
//import relevant controller functions

const router = express.Router();

router.post("/team-new", createTeam)
router.put("/team-add", addMember);
router.delete("/team/:id", removeTeam);
router.get("/loadteam/:userId",getTeam);

export default router;
