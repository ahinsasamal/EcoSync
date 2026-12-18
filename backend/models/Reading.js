const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  drain: { type: mongoose.Schema.Types.ObjectId, ref: "Drain", required: true },
  ph: { type: Number, required: true },
  turbidity: { type: Number, required: true },
  result: { type: String, enum: ["Pass", "Fail"], required: true },
  date: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Reading", schema);