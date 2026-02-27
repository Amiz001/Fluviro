import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import readingRouter from "./routes/MeterReadingRoute.js";
import billRouter from "./routes/WaterBillRoute.js";
import rateRouter from "./routes/WaterRateRoute.js";
import userRoutes from "./routes/UserRoute.js";

dotenv.config();
connectDB();

const app = express();

app.use(cors());

app.use(express.json());

//For the route registration, we use the app.use() method to specify the base URL for each set of routes.
// EX : app.use("/api/users", userRoutes);

app.use("/api/readings", readingRouter);
app.use("/api/bills", billRouter);
app.use("/api/rates", rateRouter);
app.use("/api/users", userRoutes);

const PORT = process.env.PORT || 8070;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
