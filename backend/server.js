require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const passport = require("passport");

const connectDB = require("./config/db");
const { generalLimiter } = require("./middleware/rateLimiter");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const adminRoutes = require("./routes/admin.routes");

require("./config/passport");

const app = express();

// ── Connect to MongoDB ───────────────────────────────────
connectDB();

// ── Global Middleware ────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());
app.use(generalLimiter);

// ── Request logger ───────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.originalUrl}`);
  next();
});

// ── Routes ───────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);

// ── Health check ─────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  console.log("[HEALTH] Health check pinged");
  res.json({ status: "ok" });
});

// ── 404 handler ──────────────────────────────────────────
app.use((req, res) => {
  console.log(`[404] Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ message: "Route not found" });
});

// ── Global error handler ─────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("[SERVER ERROR]", err.stack);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

// ── Start ────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 SolaraEPC server running on http://localhost:${PORT}`)
);