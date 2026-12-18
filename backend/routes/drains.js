const router = require("express").Router();
const Drain = require("../models/Drain");
const Reading = require("../models/Reading");
const { protect, allowRoles } = require("../middleware/auth");

const KINDS = ["drain", "treatment plant"];
const judge = (ph, turb) => (ph >= 6.5 && ph <= 8.5 && turb <= 10 ? "Pass" : "Fail");
const num = v => {
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
};

router.get("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const drains = await Drain.find().sort("-createdAt").lean();
    const readings = await Reading.find().sort("-date").lean();
    const latest = {};
    readings.forEach(r => {
      const k = String(r.drain);
      if (!latest[k]) latest[k] = r;
    });
    const items = drains.map(d => ({ ...d, latest: latest[String(d._id)] || null }));
    const pass = readings.filter(r => r.result === "Pass").length;
    res.json({
      items,
      totals: {
        drains: drains.filter(d => d.kind === "drain").length,
        plants: drains.filter(d => d.kind === "treatment plant").length,
        readings: readings.length,
        pass,
        fail: readings.length - pass,
        rate: readings.length ? Math.round((pass / readings.length) * 1000) / 10 : 0
      }
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { name, kind, locationName } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: "Enter a name" });
    if (!KINDS.includes(kind)) return res.status(400).json({ message: "Choose a type" });
    const drain = await Drain.create({
      name: name.trim(),
      kind,
      lat: num(req.body.lat),
      lng: num(req.body.lng),
      locationName: locationName || ""
    });
    res.status(201).json(drain);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/:id/readings", protect, allowRoles("admin"), async (req, res) => {
  try {
    const ph = num(req.body.ph);
    const turb = num(req.body.turbidity);
    if (ph === null || ph < 0 || ph > 14) return res.status(400).json({ message: "pH must be between 0 and 14" });
    if (turb === null || turb < 0) return res.status(400).json({ message: "Enter turbidity as a number" });
    const drain = await Drain.findById(req.params.id);
    if (!drain) return res.status(404).json({ message: "Drain not found" });
    const reading = await Reading.create({ drain: drain._id, ph, turbidity: turb, result: judge(ph, turb) });
    res.status(201).json(reading);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.delete("/:id", protect, allowRoles("admin"), async (req, res) => {
  try {
    await Reading.deleteMany({ drain: req.params.id });
    await Drain.findByIdAndDelete(req.params.id);
    res.json({ removed: true });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;