const mongoose = require("mongoose");
module.exports = mongoose.model("Activity", new mongoose.Schema({
  place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", required: true },
  title: { type: String, required: true },
  date: Date,
  status: { type: String, default: "Planned" },
  createdAt: { type: Date, default: Date.now }
}));