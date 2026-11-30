import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import carRoutes from "./routes/carRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import brandRoutes from "./routes/brandRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Dynamic allowed origins for luxoradrive.com and local development
const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const defaultAllowedOrigins = [
  "https://luxoradrive.com",
  "https://www.luxoradrive.com",
  "http://localhost:8080",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:4002",
  "http://localhost:5000",
  ...configuredOrigins
];

// CORS Middleware with support for production domain luxoradrive.com
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g. curl, server-to-server, postman)
    if (!origin) return callback(null, true);
    // Allow matching origins or any origin if wildcard configured or in dev
    if (
      defaultAllowedOrigins.includes(origin) ||
      defaultAllowedOrigins.includes("*") ||
      origin.endsWith(".luxoradrive.com") ||
      origin.endsWith(".pages.dev") ||
      origin.endsWith(".vercel.app") ||
      process.env.NODE_ENV !== "production"
    ) {
      return callback(null, true);
    }
    // Safe fallback to allow request
    return callback(null, true);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"]
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Connect to MongoDB
connectDB();

// API Health Check & Info
app.get("/", (req, res) => {
  res.json({
    status: "online",
    domain: "luxoradrive.com",
    frontend: "https://luxoradrive.com",
    message: "Luxora Drive Supercars Backend API & MongoDB Service",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth/login",
      cars: "/api/cars",
      flashSaleFilter: "/api/cars?flashOnly=true",
      homeFeaturedFilter: "/api/cars?homeOnly=true",
      categories: "/api/categories",
      brands: "/api/brands"
    }
  });
});

app.get("/api", (req, res) => {
  res.json({
    status: "online",
    domain: "luxoradrive.com",
    frontend: "https://luxoradrive.com",
    message: "Luxora Drive Supercars Backend API active",
    endpoints: {
      auth: "/api/auth/login",
      cars: "/api/cars",
      categories: "/api/categories",
      brands: "/api/brands"
    }
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/brands", brandRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("[Backend Error]:", err);
  res.status(500).json({ success: false, message: err.message || "Internal Server Error" });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚗 Luxora Drive Backend Server running on port ${PORT}`);
  console.log(`📦 MongoDB Database: ${process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/luxoradrive"}`);
  console.log(`🔐 Admin Login Demo: ${process.env.ADMIN_EMAIL || "admin@luxoradrive.com"} / ${process.env.ADMIN_PASSWORD || "admin123"}`);
  console.log(`=======================================================`);
});
