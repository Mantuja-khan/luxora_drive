import "./config/env.js";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import carRoutes from "./routes/carRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import brandRoutes from "./routes/brandRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import instagramRoutes from "./routes/instagramRoutes.js";
import { loadAllCarsMeta, warmCarCoverImages } from "./controllers/carController.js";
import { loadAllBrands } from "./controllers/brandController.js";
import { loadAllCategories } from "./controllers/categoryController.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Universal CORS & Preflight middleware (Resolves all CORS issues on luxoradrive.com)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "*");
  }
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma"
  );
  res.setHeader("Access-Control-Max-Age", "86400");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  next();
});

// Also use cors() package with origin: true for full compatibility
app.use(cors({
  origin: true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
  allowedHeaders: ["Origin", "X-Requested-With", "Content-Type", "Accept", "Authorization", "Cache-Control", "Pragma"]
}));

app.options("*", (req, res) => {
  const origin = req.headers.origin || "*";
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma"
  );
  res.status(204).end();
});

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
try {
  const { default: compression } = await import("compression");
  app.use(compression({ threshold: 1024 }));
} catch {
  console.warn("[Backend] compression package unavailable; continuing without gzip middleware.");
}

// Prevent stale HTTP caching on JSON API endpoints (binary media routes set public image caching)
app.use("/api", (req, res, next) => {
  if (/\/(image(\/\d+)?|logo|top-cta-image)(\?|$)/.test(req.originalUrl || "")) {
    return next();
  }
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});

// Connect to MongoDB and warm in-memory caches immediately
connectDB().then((conn) => {
  if (conn) {
    Promise.all([loadAllCategories(), loadAllBrands(), loadAllCarsMeta()])
      .then(() => warmCarCoverImages())
      .catch((err) => console.warn("[Cache Warmup Warning]:", err?.message || err));
  }
});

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
      brands: "/api/brands",
      contact: "/api/contact"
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
      brands: "/api/brands",
      contact: "/api/contact"
    }
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/instagram-reels", instagramRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("[Backend Error]:", err);
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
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
