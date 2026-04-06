import express from "express";
import { getSummary } from "../controllers/DashboardController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/summary", verifyToken, getSummary);

export default router;