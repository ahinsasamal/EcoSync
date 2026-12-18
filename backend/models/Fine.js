const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  place: { type: mongoose.Schema.Types.ObjectId, ref: "Place", default: null },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  locationName: { type: String, default: "" },
  offender: { type: String, default: "" },
  offenderPhone: { type: String, default: "" },
  vehicleNumber: { type: String, default: "" },
  offenderAddress: { type: String, default: "" },
  offenderDetails: { type: String, default: "" },
  offenderPhone: { type: String, default: "" },
  offenderAddress: { type: String, default: "" },
  vehicleNo: { type: String, default: "" },
  reason: { type: String, required: true },
  amount: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ["Unpaid", "Paid"], default: "Unpaid" },
  issuedAt: { type: Date, default: Date.now },
  paidAt: { type: Date, default: null }
});
module.exports = mongoose.model("Fine", schema);