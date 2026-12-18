const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  audience: { type: String, enum: ["children", "youth", "community", "workers"], required: true },
  place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", default: null },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  locationName: { type: String, default: "" },
  date: { type: Date, required: true },
  notes: { type: String, default: "" },
  status: { type: String, enum: ["Planned", "Done"], default: "Planned" },
  attendance: { type: Number, default: 0 }
});
module.exports = mongoose.model("Program", schema);