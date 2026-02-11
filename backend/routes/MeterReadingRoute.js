import express from "express";

import {addReading, loadReadings, removeReading, updateReading} from "../controllers/MeterReadingController.js";

const router = express.Router();

router.post("/new-reading", addReading);
router.get("/", loadReadings);
router.delete("/remove-reading/:id", removeReading);
router.put("/update-reading/:id", updateReading)

export default router;