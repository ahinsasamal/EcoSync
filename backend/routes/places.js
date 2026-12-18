const router = require("express").Router();
const Place = require("../models/Place");
const Hotspot = require("../models/Hotspot");
const Complaint = require("../models/Complaint");
const Inspection = require("../models/Inspection");
const Activity = require("../models/Activity");
const checklists = require("../checklists");
const { protect, allowRoles } = require("../middleware/auth");

const RADIUS_M = 150;
const PEN = { High: 20, Medium: 12, Low: 6 };

router.get("/checklists", protect, allowRoles("admin"), (req, res) => res.json(checklists));

router.get("/", protect, allowRoles("admin"), async (req, res) => {
  const places = await Place.find().lean();
  const spots = await Hotspot.find({ place: { $ne: null }, status: { $ne: "Resolved" } }).lean();
  const inspections = await Inspection.find().sort("-createdAt").lean();
  const latest = {};
  inspections.forEach(i => {
    const k = String(i.place);
    if (!latest[k]) latest[k] = i;
  });

  const now = Date.now();
  const out = places.map(p => {
    const mine = spots.filter(h => String(h.place) === String(p._id));
    const last = latest[String(p._id)];
    const base = last ? last.score : 100;
    const penalty = mine.reduce((s, h) => s + (PEN[h.priority] || 6), 0);
    const oldestHours = mine.length
      ? Math.max(...mine.map(h => (now - new Date(h.createdAt)) / 3600000))
      : 0;
    const agePenalty = Math.min(Math.floor(oldestHours / 24) * 2, 20);
    const score = Math.max(0, Math.round(base - penalty - agePenalty));
    return {
      ...p,
      score,
      openHotspots: mine.length,
      oldestHours: Math.round(oldestHours * 10) / 10,
      lastInspection: last ? last.createdAt : null
    };
  });
  res.json(out);
});

router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { name, type } = req.body;
    const lat = parseFloat(req.body.lat), lng = parseFloat(req.body.lng);
    if (!name || !checklists[type] || isNaN(lat) || isNaN(lng))
      return res.status(400).json({ message: "name, valid type, lat and lng are required" });

    const place = await Place.create({
      name, type, location: { type: "Point", coordinates: [lng, lat] }
    });

    const area = { $geoWithin: { $centerSphere: [[lng, lat], RADIUS_M / 6378137] } };
    await Hotspot.updateMany({ place: null, location: area }, { place: place._id });
    await Complaint.updateMany({ place: null, location: area }, { place: place._id });
    res.status(201).json(place);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post("/:id/inspections", protect, allowRoles("admin"), async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });
    const items = checklists[place.type];
    const given = req.body.checks || {};
    const checks = items.map(item => ({ item, ok: !!given[item] }));
    const score = Math.round(100 * checks.filter(c => c.ok).length / checks.length);
    const insp = await Inspection.create({
      place: place._id, inspector: req.user.id, checks, score, note: req.body.note
    });
    res.status(201).json(insp);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete("/:id", protect, allowRoles("admin"), async (req, res) => {
  await Place.findByIdAndDelete(req.params.id);
  await Hotspot.updateMany({ place: req.params.id }, { place: null });
  await Complaint.updateMany({ place: req.params.id }, { place: null });
  await Inspection.deleteMany({ place: req.params.id });
  await Activity.deleteMany({ place: req.params.id });
  res.json({ ok: true });
});

module.exports = router;