import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema({
  patientName: { type: String, required: true, trim: true, maxlength: 80 },
  phone: { type: String, trim: true, maxlength: 20 },
  description: { type: String, default: "Emergency SOS", maxlength: 500 },
  location: {
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
    accuracy: Number,
    mapsUrl: String
  },
  status: { type: String, enum: ["New", "Acknowledged", "Responding", "Resolved"], default: "New" },
  notifiedContacts: [{ name: String, phone: String, result: String }]
}, { timestamps: true });

export default mongoose.model("Incident", incidentSchema);
