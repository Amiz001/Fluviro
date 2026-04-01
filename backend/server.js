import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { startReminderScheduler } from "./services/ReminderService.js";
import ReminderRoutes from "./routes/reminderRoutes.js";
import NotificationRoutes from "./routes/NotificationRoutes.js";
import UserRoute from "./routes/UserRoute.js";


dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/reminders", ReminderRoutes);
app.use("/api/notifications", NotificationRoutes);
app.use("/api/users", UserRoute);

const PORT = process.env.PORT || 8070;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

startReminderScheduler();
