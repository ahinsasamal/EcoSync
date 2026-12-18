const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  location: { type: { type: String, default: "Point" }, coordinates: [Number] },
  createdAt: { type: Date, default: Date.now }
});
schema.index({ location: "2dsphere" });
module.exports = mongoose.model("Place", schema);