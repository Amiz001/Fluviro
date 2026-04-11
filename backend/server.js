import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import readingRouter from "./routes/MeterReadingRoute.js";
import billRouter from "./routes/WaterBillRoute.js";
import rateRouter from "./routes/WaterRateRoute.js";
import dashboardRoutes from "./routes/DashboardRoutes.js";

import meterRouter from "./routes/WaterMeterRoute.js";
import usageRouter from "./routes/UsageLimitRoute.js";

import ActivityRoute from "./routes/ActivityRoute.js";
import UserActivityRoute from "./routes/UserActivityRoute.js";

import { startReminderScheduler } from "./services/ReminderService.js";
import ReminderRoutes from "./routes/ReminderRoutes.js";
import NotificationRoutes from "./routes/NotificationRoutes.js";
import UserRoute from "./routes/UserRoute.js";
import QualityLogRoute from "./routes/WaterLogRoute.js";

dotenv.config();
await connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/activity", ActivityRoute);
app.use("/api/user-activity", UserActivityRoute);
app.use("/api/user-quality", QualityLogRoute);

app.use("/api/readings", readingRouter);
app.use("/api/bills", billRouter);
app.use("/api/rates", rateRouter);
app.use("/api/meters", meterRouter);
app.use("/api/usage", usageRouter);

app.use("/api/reminders", ReminderRoutes);
app.use("/api/notifications", NotificationRoutes);
app.use("/api/users", UserRoute);

app.use("/api/dashboard", dashboardRoutes);

const PORT = process.env.PORT || 8070;
if (!process.env.VERCEL) {
	app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
	startReminderScheduler();
} else {
	console.warn("Reminder scheduler is disabled on Vercel runtime. Use a cron/worker to trigger reminder checks.");
}

export default app;
