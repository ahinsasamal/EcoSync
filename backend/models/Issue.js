const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  category: { type: String, enum: ["suggestion", "drain"], required: true },
  kind: { type: String, default: "other" },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  imageUrl: { type: String, default: null },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  locationName: { type: String, default: "" },
  status: { type: String, enum: ["Pending", "Assigned", "Done", "Rejected"], default: "Pending" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  workerNote: { type: String, default: "" },
  afterPhotoUrl: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
  sanctionedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null }
});
module.exports = mongoose.model("Issue", schema);