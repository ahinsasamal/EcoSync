const mongoose = require("mongoose");
module.exports = mongoose.model("Task", new mongoose.Schema({
  type: { type: String, enum: ["Bin", "Hotspot"], required: true },
  target: { type: mongoose.Schema.Types.ObjectId, refPath: "type", required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  status: { type: String, default: "Assigned" },
  afterPhotoUrl: String,
  completedAt: Date,
  createdAt: { type: Date, default: Date.now }
}));