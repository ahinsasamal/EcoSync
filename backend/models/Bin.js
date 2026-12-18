const mongoose = require("mongoose");
module.exports = mongoose.model("Bin", new mongoose.Schema({
  binId: { type: String, unique: true },
  location: { type: { type: String, default: "Point" }, coordinates: [Number] },
  fillLevel: { type: Number, default: 0 },
  status: { type: String, default: "Normal" },
  lastUpdated: { type: Date, default: Date.now }
}));