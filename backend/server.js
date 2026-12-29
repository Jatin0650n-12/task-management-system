import { fileURLToPath } from "node:url";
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
if (process.env.NODE_ENV !== "production") app.use(cors());
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
if (process.env.NODE_ENV === "production") {
    app.use(express.static(fileURLToPath(new URL("../frontend/dist/", import.meta.url))));
} else {
    app.get("/", (_req, res) => res.send("Task Management API is running"));
}
app.use("/api/dashboard", dashboardRoutes); 
const PORT = process.env.PORT || 8080;

if (!process.env.JWT_SECRET || !process.env.MONGO_URL) {
    throw new Error("Set JWT_SECRET and MONGO_URL before starting the API");
}
await connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});