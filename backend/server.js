import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import reminderroutes from "./routes/reminderRoutes.js";
import notificationroutes from "./routes/notificationRoutes.js";
import { startReminderScheduler } from "./services/reminderService.js";

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/reminders", reminderroutes);
app.use("/api/notifications", notificationroutes);
// Start reminder scheduler
startReminderScheduler();

const PORT = process.env.PORT || 8070;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
