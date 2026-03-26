import express from "express";

import { addMeter, getMeters } from "../controllers/WaterMeterController.js";

const router = express.Router();

router.post("/meter", addMeter);
router.get("/meter/:userId", getMeters);

export default router;
