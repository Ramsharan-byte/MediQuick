import { Router } from "express";
import Incident from "../models/Incident.js";
import Contact from "../models/Contact.js";
import { sendEmergencySms } from "../services/sms.js";

const router = Router();

router.post("/sos", async (req, res, next) => {
  try {
    const { patientName, phone, description, latitude, longitude, accuracy } = req.body;
    if (!patientName?.trim() || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return res.status(400).json({ message: "Patient name and valid GPS coordinates are required" });
    }
    const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
    const incident = await Incident.create({
      patientName, phone, description,
      location: { latitude, longitude, accuracy, mapsUrl }
    });

    const contacts = await Contact.find();
    const outcomes = await Promise.all(contacts.map(async contact => {
      try {
        const result = await sendEmergencySms(contact, incident);
        return { name: contact.name, phone: contact.phone, result };
      } catch (error) {
        return { name: contact.name, phone: contact.phone, result: `Failed: ${error.message}` };
      }
    }));
    incident.notifiedContacts = outcomes;
    await incident.save();
    res.status(201).json({ message: "SOS incident recorded", incident, sms: outcomes });
  } catch (e) { next(e); }
});

router.get("/", async (_req, res, next) => {
  try { res.json(await Incident.find().sort({ createdAt: -1 }).limit(100)); } catch (e) { next(e); }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    const allowed = ["New", "Acknowledged", "Responding", "Resolved"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
    const incident = await Incident.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!incident) return res.status(404).json({ message: "Incident not found" });
    res.json(incident);
  } catch (e) { next(e); }
});

export default router;
