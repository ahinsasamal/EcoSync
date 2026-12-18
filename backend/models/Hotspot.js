const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  location: { type: { type: String, default: "Point" }, coordinates: [Number] },
  reportCount: { type: Number, default: 1 },
  priority: { type: String, default: "Low" },
  status: { type: String, default: "Pending" },
  place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", default: null },
  createdAt: { type: Date, default: Date.now }
});
schema.index({ location: "2dsphere" });
module.exports = mongoose.model("Hotspot", schema);