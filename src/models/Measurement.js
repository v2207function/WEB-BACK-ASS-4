import mongoose from "mongoose";

const MeasurementSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, required: true, index: true },
    field1: { type: Number },
    field2: { type: Number },
    field3: { type: Number }
    
  },
  { collection: "measurements" }
);

export default mongoose.model("Measurement", MeasurementSchema);
