const mongoose = require("mongoose");
module.exports = mongoose.model("Complaint", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  imageUrl: String,
  description: String,
  category: { type: String, default: "garbage" },
  location: { type: { type: String, default: "Point" }, coordinates: [Number] },
  status: { type: String, default: "Pending" },
  hotspot: { type: mongoose.Schema.Types.ObjectId, ref: "Hotspot" },
  place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", default: null },
  createdAt: { type: Date, default: Date.now }
}));