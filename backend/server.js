import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { startScheduler } from "./scheduler/Scheduler.js";

import reminderRoutes from "./routes/reminderRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

dotenv.config();
connectDB();

const app = express();

app.use(cors());

app.use(express.json());

//For the route registration, we use the app.use() method to specify the base URL for each set of routes.
// EX : app.use("/api/users", userRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/notifications", notificationRoutes);

const PORT = process.env.PORT || 8070;
app.listen(PORT, () => {console.log(`Server running on port ${PORT}`);
 startScheduler();}
);
