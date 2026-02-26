import express from "express";
import { getAllUserActivities, createUserActivity, updateUserActivity, deleteUserActivity } from '../controllers/UserActivityController.js'

const router = express.Router();

router.post("/", createUserActivity);
router.put("/:id", updateUserActivity);
router.delete("/:id", deleteUserActivity);
router.get("/", getAllUserActivities);

export default router;