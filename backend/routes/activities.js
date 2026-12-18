const router = require("express").Router();
const Activity = require("../models/Activity");
const { protect, allowRoles } = require("../middleware/auth");

router.get("/", protect, allowRoles("admin"), async (req, res) =>
  res.json(await Activity.find().populate("place", "name type").sort("date")));

router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { placeId, title, date } = req.body;
    if (!placeId || !title)
      return res.status(400).json({ message: "place and title are required" });
    res.status(201).json(await Activity.create({ place: placeId, title, date: date || null }));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.patch("/:id/done", protect, allowRoles("admin"), async (req, res) =>
  res.json(await Activity.findByIdAndUpdate(req.params.id, { status: "Done" }, { new: true })));

module.exports = router;