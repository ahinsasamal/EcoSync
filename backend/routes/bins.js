const router = require("express").Router();
const Bin = require("../models/Bin");

const getStatus = f => f <= 50 ? "Normal" : f <= 80 ? "Almost Full" : f <= 95 ? "Full" : "Overflow Risk";

const deviceOnly = (req, res, next) => {
  const key = process.env.DEVICE_KEY;
  if (!key) return res.status(500).json({ message: "DEVICE_KEY is not set on the server" });
  if (req.headers["x-device-key"] !== key) return res.status(401).json({ message: "Invalid device key" });
  next();
};

router.post("/update", deviceOnly, async (req, res) => {
  try {
    const { binId } = req.body;
    const level = parseFloat(req.body.fillLevel);
    if (!binId || isNaN(level)) return res.status(400).json({ message: "binId and fillLevel are required" });
    const fillLevel = Math.max(0, Math.min(100, Math.round(level)));

    let bin = await Bin.findOne({ binId });
    if (!bin) bin = new Bin({ binId });
    bin.fillLevel = fillLevel;
    bin.status = getStatus(fillLevel);
    bin.lastUpdated = new Date();

    const lat = parseFloat(req.body.lat), lng = parseFloat(req.body.lng);
    const hasLocation = bin.location && bin.location.coordinates && bin.location.coordinates.length === 2;
    if (!hasLocation && !isNaN(lat) && !isNaN(lng)) {
      bin.location = { type: "Point", coordinates: [lng, lat] };
    }
    await bin.save();
    res.json(bin);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/", async (req, res) => {
  try {
    res.json(await Bin.find());
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;