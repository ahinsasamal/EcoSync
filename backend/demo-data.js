require("dotenv").config();
const mongoose = require("mongoose");
const Fine = require("./models/Fine");
const Sign = require("./models/Sign");
const Program = require("./models/Program");
const Suggestion = require("./models/Suggestion");
const Drain = require("./models/Drain");
const Reading = require("./models/Reading");

const day = n => new Date(Date.now() - n * 86400000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  if (!(await Fine.countDocuments())) {
    await Fine.insertMany([
      { reason: "Littering in public park", offender: "Test person", amount: 500, status: "Paid", issuedAt: day(6), paidAt: day(5), locationName: "City Park" },
      { reason: "Dumping waste on the roadside", offender: "Vehicle OD02 1234", amount: 1000, status: "Unpaid", issuedAt: day(3), locationName: "Main Road" },
      { reason: "Spitting near the station", amount: 200, status: "Unpaid", issuedAt: day(1), locationName: "Railway Station" }
    ]);
    console.log("fines added");
  }
  if (!(await Sign.countDocuments())) {
    await Sign.insertMany([
      { kind: "warning sign", message: "Littering fine Rs 500", locationName: "City Park", installedAt: day(7) },
      { kind: "banner", message: "Keep our city clean", locationName: "Railway Station", installedAt: day(5) },
      { kind: "poster", message: "Segregate wet and dry waste", locationName: "School gate", installedAt: day(2) }
    ]);
    console.log("signs added");
  }
  if (!(await Program.countDocuments())) {
    await Program.insertMany([
      { title: "Clean school drive", audience: "children", date: day(10), status: "Done", attendance: 120, locationName: "Government School" },
      { title: "Youth clean-up walk", audience: "youth", date: day(4), status: "Done", attendance: 60, locationName: "City Park" },
      { title: "Colony awareness meeting", audience: "community", date: new Date(Date.now() + 2 * 86400000), status: "Planned", locationName: "Community hall" }
    ]);
    console.log("programs added");
  }
  if (!(await Suggestion.countDocuments())) {
    await Suggestion.insertMany([
      { title: "Two more bins near the gate", kind: "bin", status: "Approved", locationName: "City Park" },
      { title: "Benches along the walking track", kind: "bench", status: "Proposed", locationName: "City Park" },
      { title: "Warning signs at the drain", kind: "signage", status: "Done", locationName: "Market area" }
    ]);
    console.log("suggestions added");
  }
  if (!(await Drain.countDocuments())) {
    const a = await Drain.create({ name: "Main drain near market", kind: "drain", locationName: "Market area" });
    const b = await Drain.create({ name: "Colony drain", kind: "drain", locationName: "Sector 5 colony" });
    const c = await Drain.create({ name: "Central treatment plant", kind: "treatment plant", locationName: "Outskirts" });
    await Reading.insertMany([
      { drain: a._id, ph: 7.2, turbidity: 5, result: "Pass", date: day(2) },
      { drain: b._id, ph: 9.1, turbidity: 15, result: "Fail", date: day(1) },
      { drain: c._id, ph: 7.0, turbidity: 3, result: "Pass", date: day(1) }
    ]);
    console.log("drains added");
  }
  console.log("done");
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });