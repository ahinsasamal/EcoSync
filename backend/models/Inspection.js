const mongoose = require("mongoose");
module.exports = mongoose.model("Inspection", new mongoose.Schema({
  place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", required: true },
  inspector: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  checks: [{ item: String, ok: Boolean }],
  score: Number,
  note: String,
  createdAt: { type: Date, default: Date.now }
}));