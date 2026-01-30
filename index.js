import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

import Measurement from "./src/models/Measurement.js";
import { parseISODate, toDayRange, isValidField, computeMetrics } from "./src/utils.js";

dotenv.config();

const app = express();
app.use(express.json());

// CORS (safe default for class projects)
const corsOrigin = process.env.CORS_ORIGIN || "*";
app.use(cors({ origin: corsOrigin }));

// Static frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "public")));

// Mongo
const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  console.error("Missing MONGO_URI in environment variables.");
  process.exit(1);
}
mongoose
  .connect(mongoUri)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });

// Health
app.get("/health", (req, res) => {
  res.json({ ok: true, status: "healthy" });
});

// GET /api/measurements?field=field1&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
app.get("/api/measurements", async (req, res) => {
  try {
    const { field, start_date, end_date } = req.query;

    if (!field || typeof field !== "string") {
      return res.status(400).json({ error: "Missing required query param: field" });
    }
    if (!isValidField(field)) {
      return res.status(400).json({ error: `Invalid field name: ${field}` });
    }

    const start = parseISODate(start_date);
    const end = parseISODate(end_date);
    if (!start || !end) {
      return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD for start_date and end_date." });
    }

    const { startDt, endDt } = toDayRange(start, end);

    const docs = await Measurement.find(
      { timestamp: { $gte: startDt, $lte: endDt } },
      { timestamp: 1, [field]: 1, _id: 0 }
    ).sort({ timestamp: 1 });

    if (!docs.length) {
      return res.status(404).json({ message: "No data found in the specified date range.", data: [] });
    }

    // Normalize output
    const data = docs
      .filter((d) => typeof d[field] === "number")
      .map((d) => ({ timestamp: d.timestamp, [field]: d[field] }));

    return res.json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error while fetching measurements." });
  }
});

// GET /api/measurements/metrics?field=field1&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
app.get("/api/measurements/metrics", async (req, res) => {
  try {
    const { field, start_date, end_date } = req.query;

    if (!field || typeof field !== "string") {
      return res.status(400).json({ error: "Missing required query param: field" });
    }
    if (!isValidField(field)) {
      return res.status(400).json({ error: `Invalid field name: ${field}` });
    }

    // date range is optional, but recommended
    let filter = {};
    if (start_date && end_date) {
      const start = parseISODate(start_date);
      const end = parseISODate(end_date);
      if (!start || !end) {
        return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD for start_date and end_date." });
      }
      const { startDt, endDt } = toDayRange(start, end);
      filter = { timestamp: { $gte: startDt, $lte: endDt } };
    }

    const docs = await Measurement.find(filter, { [field]: 1, _id: 0 });

    const values = docs
      .map((d) => d[field])
      .filter((v) => typeof v === "number" && Number.isFinite(v));

    if (!values.length) {
      return res.status(404).json({ message: "No numeric data found for the selected field (and date range if provided)." });
    }

    const metrics = computeMetrics(values);
    return res.json(metrics);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error while computing metrics." });
  }
});

// 404 fallback for APIs
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found." });
});

// Start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
