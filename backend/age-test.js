require("dotenv").config();
const mongoose = require("mongoose");
const Hotspot = require("./models/Hotspot");
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const list = await Hotspot.find({ status: { $ne: "Resolved" } }).sort("createdAt");
  const days = [4, 2];
  for (let i = 0; i < list.length && i < days.length; i++) {
    list[i].createdAt = new Date(Date.now() - days[i] * 86400000);
    await list[i].save();
    console.log("Hotspot " + (i + 1) + " is now " + days[i] + " days old");
  }
  if (list.length === 0) console.log("No open hotspots. Submit a citizen report first.");
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });