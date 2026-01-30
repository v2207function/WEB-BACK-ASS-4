import dotenv from "dotenv";
import mongoose from "mongoose";
import Measurement from "../src/models/Measurement.js";

dotenv.config();

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  console.error("Missing MONGO_URI in environment variables.");
  process.exit(1);
}

function randAround(mean, spread) {
  return Math.round((mean + (Math.random() - 0.5) * spread) * 10) / 10;
}

async function main() {
  await mongoose.connect(mongoUri);
  console.log("Connected");

  // Clear old
  await Measurement.deleteMany({});

  // Create 14 days of hourly data (336 docs)
  const now = new Date();
  const start = new Date(now);
  start.setUTCDate(now.getUTCDate() - 14);
  start.setUTCHours(0,0,0,0);

  const docs = [];
  const totalHours = 14 * 24;
  for (let i = 0; i < totalHours; i++) {
    const ts = new Date(start);
    ts.setUTCHours(start.getUTCHours() + i);

    docs.push({
      timestamp: ts,
      field1: randAround(22, 8),   // e.g., temperature
      field2: randAround(55, 25),  // e.g., humidity
      field3: randAround(420, 120) // e.g., CO2 ppm
    });
  }

  await Measurement.insertMany(docs);
  console.log(`Inserted ${docs.length} measurement documents`);

  await mongoose.disconnect();
  console.log(" Done");
}

main().catch((err) => {
  console.error(" Seed error:", err);
  process.exit(1);
});
