import express from "express";
import {
	addLimit,
	updateLimit,
	getCurrentLimit,
} from "../controllers/UsageLimitController.js";

const router = express.Router();

router.post("/add-limit/:id", addLimit);
router.put("/change-limit/:id", updateLimit);
router.get("/current-limit/:id", getCurrentLimit);

export default router;
