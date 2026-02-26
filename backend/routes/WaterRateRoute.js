import express from "express";

import { addRate } from "../controllers/WaterRateController.js";

const router = express.Router();

router.post("/new-rate", addRate);

export default router;
