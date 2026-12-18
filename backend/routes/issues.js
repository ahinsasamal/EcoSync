const router = require("express").Router();
const multer = require("multer");
const fs = require("fs");
const Issue = require("../models/Issue");
const User = require("../models/User");
const { protect, allowRoles } = require("../middleware/auth");

fs.mkdirSync("uploads", { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads/",
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s/g, "_"))
  })
});

const num = v => {
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
};

// Citizen sends a request
router.post("/", protect, allowRoles("citizen"), upload.single("image"), async (req, res) => {
  try {
    const { category, kind, title, description, locationName } = req.body;
    if (!["suggestion", "drain"].includes(category)) return res.status(400).json({ message: "Choose a request type" });
    if (!title || !title.trim()) return res.status(400).json({ message: "Enter a short title" });
    const lat = num(req.body.lat), lng = num(req.body.lng);
    if (lat === null && !(locationName && locationName.trim())) {
      return res.status(400).json({ message: "Set the location on the map or type the area" });
    }
    const issue = await Issue.create({
      category, kind: kind || "other", title: title.trim(), description: description || "",
      imageUrl: req.file ? "/uploads/" + req.file.filename : null,
      lat, lng, locationName: locationName || "", user: req.user.id
    });
    res.status(201).json(issue);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Citizen sees own requests
router.get("/my", protect, allowRoles("citizen"), async (req, res) => {
  try {
    res.json(await Issue.find({ user: req.user.id }).populate("assignedTo", "name").sort("-createdAt"));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Admin sees all requests
router.get("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const items = await Issue.find().populate("user", "name email").populate("assignedTo", "name email").sort("-createdAt");
    const count = s => items.filter(i => i.status === s).length;
    res.json({
      items,
      totals: { total: items.length, pending: count("Pending"), assigned: count("Assigned"), done: count("Done") }
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/workers", protect, allowRoles("admin"), async (req, res) => {
  try {
    res.json(await User.find({ role: "worker" }).select("name email"));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Admin sanctions and assigns
router.patch("/:id/assign", protect, allowRoles("admin"), async (req, res) => {
  try {
    const worker = await User.findOne({ _id: req.body.worker, role: "worker" });
    if (!worker) return res.status(400).json({ message: "Choose a worker" });
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Request not found" });
    if (issue.status === "Done") return res.status(400).json({ message: "This request is already done" });
    issue.status = "Assigned";
    issue.assignedTo = worker._id;
    issue.sanctionedAt = new Date();
    await issue.save();
    res.json(issue);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.patch("/:id/reject", protect, allowRoles("admin"), async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Request not found" });
    issue.status = "Rejected";
    await issue.save();
    res.json(issue);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Worker sees assigned jobs and finishes them
router.get("/assigned", protect, allowRoles("worker"), async (req, res) => {
  try {
    res.json(await Issue.find({ assignedTo: req.user.id, status: "Assigned" }).sort("sanctionedAt"));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.patch("/:id/done", protect, allowRoles("worker"), upload.single("image"), async (req, res) => {
  try {
    const issue = await Issue.findOne({ _id: req.params.id, assignedTo: req.user.id, status: "Assigned" });
    if (!issue) return res.status(404).json({ message: "Job not found" });
    if (!req.file) return res.status(400).json({ message: "Add an after-work photo before marking done" });
    issue.afterPhotoUrl = "/uploads/" + req.file.filename;
    issue.status = "Done";
    issue.workerNote = req.body.note || "";
    issue.completedAt = new Date();
    await issue.save();
    res.json(issue);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;