import express from "express";
import { addLimit } from "../controllers/UsageLimitController.js";

const router = express.Router();

router.post("/add-limit/:id", addLimit);

export default router;
