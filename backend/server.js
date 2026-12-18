require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("EcoSync API running"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/bins", require("./routes/bins"));
app.use("/uploads", express.static("uploads"));
app.use("/api/complaints", require("./routes/complaints"));
app.use("/api/tasks", require("./routes/tasks"));
app.use("/api/route", require("./routes/route"));
app.use("/api/places", require("./routes/places"));
app.use("/api/activities", require("./routes/activities"));
app.use("/api/waste", require("./routes/waste"));
app.use("/api/enforcement", require("./routes/enforcement"));
app.use("/api/awareness", require("./routes/awareness"));
app.use("/api/suggestions", require("./routes/suggestions"));
app.use("/api/drains", require("./routes/drains"));

app.use("/api/issues", require("./routes/issues"));

mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 90000,
  connectTimeoutMS: 90000
})
  .then(() => app.listen(process.env.PORT, () => console.log("Server up")))
  .catch(err => console.error(err));