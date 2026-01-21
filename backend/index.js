const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

const app = express();

// ✅ CORS FIX
app.use(
  cors({
    origin: "http://localhost:5174", // your frontend URL
    credentials: true,
  })
);

app.use(express.json());

// ✅ routes
app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentRoutes);

mongoose
  .connect("YOUR_MONGODB_URL")
  .then(() => console.log("connected ✅"))
  .catch((err) => console.log(err));

app.get("/", (req, res) => {
  res.send("Backend running ✅");
});

app.listen(3001, () => {
  console.log("http://localhost:3001 ✅");
});
app.use(cors());
