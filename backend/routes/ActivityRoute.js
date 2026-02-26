import express from "express";
import { getActivity, getAllActivities, createActivity, updateActivity, deleteActivity } from '../controllers/ActivityController.js'

const router = express.Router();

router.post("/", createActivity);
router.put("/:id", updateActivity);
router.delete("/:id", deleteActivity);
router.get("/", getAllActivities);

export default router;