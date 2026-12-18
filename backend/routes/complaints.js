const router = require("express").Router();
const multer = require("multer");
const fs = require("fs");
const Complaint = require("../models/Complaint");
const Hotspot = require("../models/Hotspot");
const Place = require("../models/Place");
const { protect, allowRoles } = require("../middleware/auth");

fs.mkdirSync("uploads", { recursive: true });
const upload = multer({ storage: multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s/g, "_"))
})});

const getPriority = n => n >= 5 ? "High" : n >= 3 ? "Medium" : "Low";

router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    const lat = parseFloat(req.body.lat), lng = parseFloat(req.body.lng);
    if (isNaN(lat) || isNaN(lng)) return res.status(400).json({ message: "lat and lng required" });
    const point = { type: "Point", coordinates: [lng, lat] };

    let hotspot = await Hotspot.findOne({
      status: { $ne: "Resolved" },
      location: { $near: { $geometry: point, $maxDistance: 5 } }
    });

    if (hotspot) {
      hotspot.reportCount += 1;
      hotspot.priority = getPriority(hotspot.reportCount);
    } else {
      hotspot = new Hotspot({ location: point });
    }

    const place = await Place.findOne({
      location: { $near: { $geometry: point, $maxDistance: 150 } }
    });
    if (place && !hotspot.place) hotspot.place = place._id;
    await hotspot.save();

    const complaint = await Complaint.create({
      user: req.user.id,
      imageUrl: req.file ? "/uploads/" + req.file.filename : null,
      description: req.body.description,
      category: req.body.category,
      location: point,
      hotspot: hotspot._id,
      place: place ? place._id : null
    });
    res.status(201).json({ complaint, hotspot });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/my", protect, async (req, res) =>
  res.json(await Complaint.find({ user: req.user.id }).sort("-createdAt")));

router.get("/", protect, allowRoles("admin"), async (req, res) =>
  res.json(await Complaint.find().populate("hotspot").sort("-createdAt")));

router.get("/hotspots", protect, allowRoles("admin", "worker"), async (req, res) =>
  res.json(await Hotspot.find().sort("-reportCount")));

module.exports = router;