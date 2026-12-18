const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  category: { type: String, enum: ["organic", "plastic", "paper", "metal"], required: true },
  kg: { type: Number, required: true, min: 0 },
  date: { type: Date, default: Date.now },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
});
module.exports = mongoose.model("Waste", schema);