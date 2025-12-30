import express from "express";
import cors from "cors";
import orderRoutes from "./routes/orderRoutes.js";
import analyzeRoutes from "./routes/analyzeRoutes.js";
import riskRoutes from "./routes/riskRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { connectDB } from "./config/db.js";

export const app = express();

app.use(cors());
app.use(express.json());

if (process.env.MONGO_URI) {
  connectDB();
}

app.get("/", (req, res) => {
  res.send("Backend running...");
});

// attach routes
app.use("/api", orderRoutes);
app.use("/api", analyzeRoutes);
app.use("/api", riskRoutes);
app.use("/api", chatRoutes);
