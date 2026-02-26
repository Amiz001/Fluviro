import express from "express";

import { addMeter } from "../controllers/WaterMeterController.js";

const router = express.Router();

router.post("/meter", addMeter);

export default router;
