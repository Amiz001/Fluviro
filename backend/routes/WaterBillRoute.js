import express from "express";

import { calcBill } from "../controllers/WaterBillController.js";

const router = express.Router();

router.post("/bill/:id", calcBill);
router.get("/bill/:id", calcBill);

export default router;
