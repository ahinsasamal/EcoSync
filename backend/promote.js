require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
(async () => {
  const [email, role] = process.argv.slice(2);
  await mongoose.connect(process.env.MONGO_URI);
  const u = await User.findOneAndUpdate({ email }, { role }, { new: true });
  console.log(u ? u.email + " is now " + u.role : "User not found");
  process.exit();
})();