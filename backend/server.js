import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js"; 

import ActivityRoute from "./routes/ActivityRoute.js";
import UserActivityRoute from "./routes/UserActivityRoute.js";

dotenv.config();
connectDB();

const app = express();

app.use(cors());

app.use(express.json());


//For the route registration, we use the app.use() method to specify the base URL for each set of routes.
// EX : app.use("/api/users", userRoutes);

app.use('/api/activity',ActivityRoute);
app.use('/api/user-activity',UserActivityRoute);

const PORT = process.env.PORT || 8070;
app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);

