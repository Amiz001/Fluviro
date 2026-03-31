import express from "express";

import {
	addMeter,
	getMeters,
	getAllMeters,
} from "../controllers/WaterMeterController.js";

const router = express.Router();

router.post("/meter", addMeter);
router.get("/meter", getAllMeters);
router.get("/meter/:userId", getMeters);

export default router;
