import authRoutes from "./routes/authRoutes.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import taskRoutes from "./routes/taskRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";



dotenv.config();

const app = express();

app.use(express.json());
app.use(cors());
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.get("/", (req, res) => {
    res.send("Task Management API is running");
});
app.use("/api/dashboard", dashboardRoutes); 
const PORT = process.env.PORT || 8080;

await connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});