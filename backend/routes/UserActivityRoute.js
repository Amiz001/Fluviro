import express from "express";
import { getAllUserActivities, getAllUserActivitiesById, createUserActivity, updateUserActivity, deleteUserActivity } from '../controllers/UserActivityController.js'

const router = express.Router();

router.post("/", createUserActivity);
router.put("/:id", updateUserActivity);
router.delete("/:id", deleteUserActivity);
router.get("/", getAllUserActivities);
router.get("/:id", getAllUserActivitiesById);

export default router;