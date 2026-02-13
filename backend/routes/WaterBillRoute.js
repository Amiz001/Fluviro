import express from "express";

import { calcBill } from "../controllers/WaterBillController.js";

const router = express.Router();

router.get("/bill/:id", calcBill);

export default router;
