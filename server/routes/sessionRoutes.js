const express = require("express");
const mongoose = require("mongoose");
const StudySession = require("../models/StudySession");
const protect = require("../middleware/authMiddleware");

const router = express.Router();
const allowedFields = ["subject", "topic", "studyDate", "duration", "reminderTime", "status"];

router.use(protect);

router.post("/", async (req, res) => {
  try {
    const { subject, topic, studyDate, duration, reminderTime } = req.body;
    if (!subject || !topic || !studyDate || !duration || !reminderTime) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }
    if (!Number.isFinite(Number(duration)) || Number(duration) <= 0) {
      return res.status(400).json({ message: "Duration must be greater than zero" });
    }
    const parsedDate = new Date(studyDate);
    if (Number.isNaN(parsedDate.getTime())) return res.status(400).json({ message: "Invalid study date" });

    const session = await StudySession.create({
      subject, topic, studyDate: parsedDate, duration: Number(duration), reminderTime, user: req.user.id
    });
    res.status(201).json(session);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not create session" });
  }
});

router.get("/", async (req, res) => {
  try {
    const sessions = await StudySession.find({ user: req.user.id }).sort({ studyDate: 1, reminderTime: 1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: "Could not load sessions" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid session ID" });
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (updates.duration !== undefined && Number(updates.duration) <= 0) {
      return res.status(400).json({ message: "Duration must be greater than zero" });
    }
    if (updates.duration !== undefined) updates.duration = Number(updates.duration);

    const session = await StudySession.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updates,
      { new: true, runValidators: true }
    );
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json(session);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not update session" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid session ID" });
    const session = await StudySession.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json({ message: "Session deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete session" });
  }
});

module.exports = router;
