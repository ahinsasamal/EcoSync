const router = require("express").Router();
const Fine = require("../models/Fine");
const Sign = require("../models/Sign");
const { protect, allowRoles } = require("../middleware/auth");

router.get("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const fines = await Fine.find().populate("place", "name type").sort("-issuedAt");
    const signs = await Sign.find().populate("place", "name type").sort("-installedAt");
    const sum = list => list.reduce((s, f) => s + f.amount, 0);
    const paid = fines.filter(f => f.status === "Paid");
    const unpaid = fines.filter(f => f.status === "Unpaid");
    res.json({
      fines, signs,
      totals: { issued: sum(fines), collected: sum(paid), outstanding: sum(unpaid), count: fines.length }
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/fines", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { place, offender, reason, amount } = req.body;
    const amt = parseFloat(amount);
    if (!reason || !reason.trim()) return res.status(400).json({ message: "Enter a reason" });
    if (isNaN(amt) || amt <= 0) return res.status(400).json({ message: "Enter an amount above 0" });
    const fine = await Fine.create({
      place: place || null, lat: isNaN(parseFloat(req.body.lat)) ? null : parseFloat(req.body.lat), lng: isNaN(parseFloat(req.body.lng)) ? null : parseFloat(req.body.lng), locationName: req.body.locationName || "", offender: offender || "", offenderPhone: req.body.offenderPhone || "", vehicleNumber: req.body.vehicleNumber || "", offenderAddress: req.body.offenderAddress || "", offenderDetails: req.body.offenderDetails || "", offenderPhone: req.body.offenderPhone || "", offenderAddress: req.body.offenderAddress || "", vehicleNo: req.body.vehicleNo || "", reason: reason.trim(), amount: amt
    });
    res.status(201).json(fine);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.patch("/fines/:id/pay", protect, allowRoles("admin"), async (req, res) => {
  try {
    const fine = await Fine.findById(req.params.id);
    if (!fine) return res.status(404).json({ message: "Fine not found" });
    fine.status = "Paid";
    fine.paidAt = new Date();
    await fine.save();
    res.json(fine);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post("/signs", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { place, kind, message } = req.body;
    if (!["poster", "banner", "warning sign"].includes(kind)) {
      return res.status(400).json({ message: "Choose a valid type" });
    }
    if (!message || !message.trim()) return res.status(400).json({ message: "Enter the message" });
    const sign = await Sign.create({ place: place || null, lat: isNaN(parseFloat(req.body.lat)) ? null : parseFloat(req.body.lat), lng: isNaN(parseFloat(req.body.lng)) ? null : parseFloat(req.body.lng), locationName: req.body.locationName || "", kind, message: message.trim() });
    res.status(201).json(sign);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.delete("/signs/:id", protect, allowRoles("admin"), async (req, res) => {
  try {
    await Sign.findByIdAndDelete(req.params.id);
    res.json({ removed: true });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;