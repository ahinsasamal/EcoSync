const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", default: null },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  locationName: { type: String, default: "" },
  kind: { type: String, enum: ["poster", "banner", "warning sign"], required: true },
  message: { type: String, required: true },
  installedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Sign", schema);