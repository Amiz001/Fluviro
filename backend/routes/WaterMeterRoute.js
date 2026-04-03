import express from "express";

import {
	addMeter,
	getMeters,
	getAllMeters,
	updateMeter,
	deleteMeter,
} from "../controllers/WaterMeterController.js";

const router = express.Router();

router.post("/meter", addMeter);
router.get("/meter", getAllMeters);
router.get("/meter/:userId", getMeters);
router.put("/meter/:meterId", updateMeter);
router.delete("/meter/:meterId", deleteMeter);

export default router;
