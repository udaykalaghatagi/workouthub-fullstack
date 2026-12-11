import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import exerciseRoutes from "./routes/exerciseRoutes.js";
import workoutRoutes from "./routes/workoutRoutes.js";
import progressRoutes from "./routes/progressRoutes.js";
import challengeRoutes from "./routes/challengeRoutes.js";
import workoutSessionRoutes from "./routes/workoutSessionRoutes.js";
import personalRecordRoutes from "./routes/personalRecordRoutes.js";

// Load environment variables from backend/.env
dotenv.config();

// Connect to MongoDB Atlas
connectDB();

const app = express();

// Configure CORS for local development and production frontend
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Parse incoming JSON and form bodies (higher limit supports base64 profile image uploads if used)
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Root & Health Check routes
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Workout Hub API",
  });
});

app.get("/api/health", (req, res) => {
  const dbStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    server: "running",
    database: dbStates[readyState] || "unknown",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/workout-sessions", workoutSessionRoutes);
app.use("/api/personal-records", personalRecordRoutes);

// Centralized error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
});
