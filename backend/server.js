import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import prisma from "./config/db.js";

import authRoutes from "./routes/auth.js";
import tasteProfileRoutes from "./routes/tasteProfile.js";
import productRoutes from "./routes/products.js";
import brandRoutes from "./routes/brands.js";
import categoryRoutes from "./routes/categories.js";
import collectionRoutes from "./routes/collections.js";
import priceAlertRoutes from "./routes/priceAlerts.js";
import orderRoutes from "./routes/orders.js";
import shelfRoutes from "./routes/shelves.js";
import smartPickRoutes from "./routes/smartPick.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Security
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "10mb" }));

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  message: { error: "Too many requests. Try again in a minute." },
});

const apiLimiter = rateLimit({
  windowMs: 60_000,
  max: 100,
  message: { error: "Rate limit exceeded." },
});

app.use("/api/auth", authLimiter);
app.use("/api", apiLimiter);

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", db: "ok" });
  } catch {
    res.status(503).json({ status: "down", db: "fail" });
  }
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/taste-profile", tasteProfileRoutes);
app.use("/api/products", productRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/price-alerts", priceAlertRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/shelves", shelfRoutes);
app.use("/api/smart-pick", smartPickRoutes);

// SPA static serving
app.use(express.static(path.join(__dirname, "../frontend/dist")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
});

// Error sanitization
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    error: process.env.NODE_ENV === "production" ? "Internal server error" : err.message,
  });
});

// Start server
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Pickcraft API running on port ${PORT}`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  server.close(() => prisma.$disconnect());
});
process.on("SIGINT", () => {
  server.close(() => prisma.$disconnect());
});