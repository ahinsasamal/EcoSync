const router = require("express").Router();
const Waste = require("../models/Waste");
const { protect, allowRoles } = require("../middleware/auth");

const CATS = ["organic", "plastic", "paper", "metal"];
const r1 = n => Math.round(n * 10) / 10;

router.get("/summary", protect, allowRoles("admin", "worker"), async (req, res) => {
  try {
    const rows = await Waste.find().sort("-date");
    const totals = { organic: 0, plastic: 0, paper: 0, metal: 0 };
    rows.forEach(r => { totals[r.category] += r.kg; });
    CATS.forEach(c => { totals[c] = r1(totals[c]); });
    const total = r1(CATS.reduce((s, c) => s + totals[c], 0));
    const recycled = r1(totals.plastic + totals.paper + totals.metal);
    const rate = total > 0 ? r1((recycled / total) * 100) : 0;
    res.json({ totals, total, recycled, rate, recent: rows.slice(0, 10) });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/", protect, allowRoles("admin", "worker"), async (req, res) => {
  try {
    const { category, kg, date } = req.body;
    if (!CATS.includes(category)) return res.status(400).json({ message: "Choose a valid category" });
    const amount = parseFloat(kg);
    if (isNaN(amount) || amount <= 0) return res.status(400).json({ message: "Enter an amount above 0" });
    const entry = await Waste.create({
      category, kg: amount, date: date ? new Date(date) : new Date(), user: req.user.id
    });
    res.status(201).json(entry);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/sample", protect, allowRoles("admin"), async (req, res) => {
  try {
    const docs = [];
    for (let i = 0; i < 20; i++) {
      docs.push({
        category: CATS[i % 4],
        kg: Math.round(20 + Math.random() * 80),
        date: new Date(Date.now() - Math.random() * 30 * 86400000)
      });
    }
    await Waste.insertMany(docs);
    res.status(201).json({ added: docs.length });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;