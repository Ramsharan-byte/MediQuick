import { Router } from "express";
import Contact from "../models/Contact.js";

const router = Router();

router.get("/", async (_req, res, next) => {
  try { res.json(await Contact.find().sort({ createdAt: -1 })); } catch (e) { next(e); }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, phone, relationship } = req.body;
    if (!name?.trim() || !phone?.trim()) return res.status(400).json({ message: "Name and phone are required" });
    const contact = await Contact.create({ name, phone, relationship });
    res.status(201).json(contact);
  } catch (e) { next(e); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Contact not found" });
    res.json({ message: "Contact deleted" });
  } catch (e) { next(e); }
});

export default router;
