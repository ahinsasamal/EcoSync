const router = require("express").Router();
const Program = require("../models/Program");
const { protect, allowRoles } = require("../middleware/auth");

const AUD = ["children", "youth", "community", "workers"];

router.get("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const programs = await Program.find().populate("place", "name type").sort("-date");
    const done = programs.filter(p => p.status === "Done");
    const byAudience = {};
    AUD.forEach(a => { byAudience[a] = 0; });
    done.forEach(p => { byAudience[p.audience] += p.attendance; });
    res.json({
      programs,
      totals: {
        count: programs.length,
        planned: programs.length - done.length,
        done: done.length,
        attendance: done.reduce((s, p) => s + p.attendance, 0),
        byAudience
      }
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { title, audience, place, date, notes } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ message: "Enter a title" });
    if (!AUD.includes(audience)) return res.status(400).json({ message: "Choose an audience" });
    if (!date) return res.status(400).json({ message: "Choose a date" });
    const program = await Program.create({
      title: title.trim(), audience, place: place || null, lat: isNaN(parseFloat(req.body.lat)) ? null : parseFloat(req.body.lat), lng: isNaN(parseFloat(req.body.lng)) ? null : parseFloat(req.body.lng), locationName: req.body.locationName || "", date: new Date(date), notes: notes || ""
    });
    res.status(201).json(program);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.patch("/:id/done", protect, allowRoles("admin"), async (req, res) => {
  try {
    const n = parseInt(req.body.attendance, 10);
    if (isNaN(n) || n < 0) return res.status(400).json({ message: "Enter the attendance as a number" });
    const program = await Program.findById(req.params.id);
    if (!program) return res.status(404).json({ message: "Program not found" });
    program.status = "Done";
    program.attendance = n;
    await program.save();
    res.json(program);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.delete("/:id", protect, allowRoles("admin"), async (req, res) => {
  try {
    await Program.findByIdAndDelete(req.params.id);
    res.json({ removed: true });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;