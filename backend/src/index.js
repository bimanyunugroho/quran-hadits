
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const pool = require("./config/database");
const logger = require("./config/logger");
const runMigrations = require("./migrations/run");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

// Security
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || "*", credentials: true }));
app.use(compression());

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: { success: false, message: "Terlalu banyak permintaan" } });
app.use("/api", limiter);

// Logging & Parsing
app.use(morgan("combined"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => res.json({ status: "OK", timestamp: new Date() }));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/quran", require("./routes/quran"));
app.use("/api/hadith", require("./routes/hadith"));
app.use("/api/bookmarks", require("./routes/bookmarks"));
app.use("/api/stats", require("./routes/stats"));

// 404
app.use((req, res) => res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" }));

// Error handler
app.use(errorHandler);

async function start() {
  try {
    await pool.query("SELECT 1");
    logger.info("Database connected");
    await runMigrations();
    app.listen(PORT, () => logger.info(`Server berjalan di port ${PORT}`));
  } catch (err) {
    logger.error("Gagal start server:", err);
    process.exit(1);
  }
}

start();
