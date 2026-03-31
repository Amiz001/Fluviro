import express from "express";

import { addRate, getWaterRate } from "../controllers/WaterRateController.js";

const router = express.Router();

router.post("/new-rate", addRate);
router.get("/rates", getWaterRate);

export default router;
