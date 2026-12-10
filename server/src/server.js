import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);
app.use(express.json());
app.use(morgan("dev"));

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to EcoTrack API",
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "EcoTrack backend is running",
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`EcoTrack server running on port ${PORT}`);
});
