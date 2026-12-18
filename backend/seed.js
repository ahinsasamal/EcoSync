require("dotenv").config();
const mongoose = require("mongoose");
const Bin = require("./models/Bin");
const st = f => f <= 50 ? "Normal" : f <= 80 ? "Almost Full" : f <= 95 ? "Full" : "Overflow Risk";
const data = [
  ["BIN-001", 92, 85.8245, 20.2961], ["BIN-002", 42, 85.8300, 20.3000],
  ["BIN-003", 98, 85.8200, 20.2900], ["BIN-004", 87, 85.8350, 20.2950],
  ["BIN-005", 35, 85.8100, 20.3050]
];
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const [binId, fill, lng, lat] of data)
    await Bin.findOneAndUpdate({ binId },
      { fillLevel: fill, status: st(fill), location: { type: "Point", coordinates: [lng, lat] }, lastUpdated: new Date() },
      { upsert: true });
  console.log("Seeded");
  process.exit();
})();