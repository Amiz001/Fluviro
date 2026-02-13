import express from "express";

import {addReading, loadReadings, removeReading, updateReading, getSummary, getUsage, calcBill} from "../controllers/MeterReadingController.js";

const router = express.Router();


//Basic CRUD operations
router.post("/new-reading", addReading);
router.get("/", loadReadings);
router.delete("/remove-reading/:id", removeReading);
router.put("/update-reading/:id", updateReading)

//Summary operations
router.get("/summary/:id", getSummary);
router.get("/usage/:id", getUsage);


export default router;