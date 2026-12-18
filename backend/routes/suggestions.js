const router = require("express").Router();
const Suggestion = require("../models/Suggestion");
const { protect, allowRoles } = require("../middleware/auth");

const KINDS = ["bin", "bench", "signage", "water tap", "toilet", "lighting", "other"];
const STATUSES = ["Proposed", "Approved", "Done"];

router.get("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const items = await Suggestion.find().populate("place", "name type").sort("-createdAt");
    const count = s => items.filter(i => i.status === s).length;
    res.json({
      items,
      totals: { total: items.length, proposed: count("Proposed"), approved: count("Approved"), done: count("Done") }
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/", protect, async (req, res) => {
  try {
    const { title, kind, place, note } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ message: "Enter a title" });
    if (!KINDS.includes(kind)) return res.status(400).json({ message: "Choose a type" });
    const item = await Suggestion.create({
      title: title.trim(), kind, place: place || null, lat: isNaN(parseFloat(req.body.lat)) ? null : parseFloat(req.body.lat), lng: isNaN(parseFloat(req.body.lng)) ? null : parseFloat(req.body.lng), locationName: req.body.locationName || "", note: note || "", user: req.user.id
    });
    res.status(201).json(item);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.patch("/:id/status", protect, allowRoles("admin"), async (req, res) => {
  try {
    if (!STATUSES.includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
    const item = await Suggestion.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Suggestion not found" });
    item.status = req.body.status;
    await item.save();
    res.json(item);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.delete("/:id", protect, allowRoles("admin"), async (req, res) => {
  try {
    await Suggestion.findByIdAndDelete(req.params.id);
    res.json({ removed: true });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;