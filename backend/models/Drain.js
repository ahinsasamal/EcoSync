const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  kind: { type: String, enum: ["drain", "treatment plant"], default: "drain" },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  locationName: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Drain", schema);