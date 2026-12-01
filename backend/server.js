import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import contactsRouter from "./src/routes/contacts.js";
import incidentsRouter from "./src/routes/incidents.js";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "MediQuick API" }));
app.use("/api/contacts", contactsRouter);
app.use("/api/incidents", incidentsRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const port = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mediquick");
  console.log("Connected to MongoDB");
  app.listen(port, () => console.log(`MediQuick API running on http://localhost:${port}`));
} catch (error) {
  console.error("Could not connect to MongoDB. Check MONGODB_URI.", error.message);
  process.exit(1);
}
