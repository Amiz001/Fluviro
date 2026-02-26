import express from "express";
import { addLimit, updateLimit } from "../controllers/UsageLimitController.js";

const router = express.Router();

router.post("/add-limit/:id", addLimit);
router.put("/change-limit/:id", updateLimit);

export default router;
