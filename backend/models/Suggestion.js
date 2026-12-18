const mongoose = require("mongoose");
const KINDS = ["bin", "bench", "signage", "water tap", "toilet", "lighting", "other"];
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  kind: { type: String, enum: KINDS, default: "other" },
  place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", default: null },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  locationName: { type: String, default: "" },
  note: { type: String, default: "" },
  status: { type: String, enum: ["Proposed", "Approved", "Done"], default: "Proposed" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Suggestion", schema);