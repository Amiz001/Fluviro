import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js"; 

import ActivityRoute from "./routes/ActivityRoute.js";
import UserActivityRoute from "./routes/UserActivityRoute.js";
import UserRoute from "./routes/userroute.js";
import QualityLogRoute from "./routes/WaterLogRoute.js"

dotenv.config();
connectDB();

const app = express();

app.use(cors());

app.use(express.json());

app.use('/api/users',UserRoute);
app.use('/api/activity',ActivityRoute);
app.use('/api/user-activity',UserActivityRoute);
app.use('/api/user-quality',QualityLogRoute);

const PORT = process.env.PORT || 8070;
app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);

