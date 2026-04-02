import express from "express";

import { addRate, getWaterRate, updateRate } from "../controllers/WaterRateController.js";

const router = express.Router();

router.post("/new-rate", addRate);
router.get("/rates", getWaterRate);
router.put("/rates/:rateId", updateRate);

export default router;
