const router = require("express").Router();
const multer = require("multer");
const fs = require("fs");
const Task = require("../models/Task");
const Bin = require("../models/Bin");
const Hotspot = require("../models/Hotspot");
const Complaint = require("../models/Complaint");
const User = require("../models/User");
const { protect, allowRoles } = require("../middleware/auth");

fs.mkdirSync("uploads", { recursive: true });
const upload = multer({ storage: multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s/g, "_"))
})});

// admin assigns a bin or hotspot to a worker
router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { type, targetId, workerId } = req.body;
    const task = await Task.create({ type, target: targetId, assignedTo: workerId });
    res.status(201).json(task);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// admin sees all tasks
router.get("/", protect, allowRoles("admin"), async (req, res) =>
  res.json(await Task.find().populate("target").populate("assignedTo", "name email").sort("-createdAt")));

// admin lists workers (must stay above any "/:id" routes)
router.get("/workers", protect, allowRoles("admin"), async (req, res) =>
  res.json(await User.find({ role: "worker" }).select("name email")));

// worker sees own open tasks
router.get("/my", protect, allowRoles("worker"), async (req, res) =>
  res.json(await Task.find({ assignedTo: req.user.id, status: "Assigned" }).populate("target")));

// worker marks collected (optional after-photo in field "image")
router.patch("/:id/complete", protect, allowRoles("worker"), upload.single("image"), async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, assignedTo: req.user.id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.status === "Completed") return res.status(400).json({ message: "Already completed" });
    if (!req.file) return res.status(400).json({ message: "Add an after-collection photo before marking collected" });

    task.status = "Completed";
    task.completedAt = new Date();
    if (req.file) task.afterPhotoUrl = "/uploads/" + req.file.filename;
    await task.save();

    if (task.type === "Bin") {
      await Bin.findByIdAndUpdate(task.target, { fillLevel: 0, status: "Normal", lastUpdated: new Date() });
    } else {
      await Hotspot.findByIdAndUpdate(task.target, { status: "Resolved" });
      await Complaint.updateMany({ hotspot: task.target }, { status: "Resolved" });
    }
    res.json(task);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;