import express from "express";
import * as waterQualityController from "../controllers/QualityLogController.js";

const router = express.Router();

// GET routes
router.get("/all/:userId", waterQualityController.getUserWaterQualityLogs);
router.get("/latest/:userId", waterQualityController.getLatestWaterQualityLog);
router.get("/:id", waterQualityController.getWaterQualityLogById);

export default router;