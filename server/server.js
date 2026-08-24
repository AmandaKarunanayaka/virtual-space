const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const Access = require("./models/Access");
const accessRoutes = require("./routes/accessRoutes");
const entryRoutes = require("./routes/entryRoutes");

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/access", accessRoutes);
app.use("/api/entries", entryRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Virtual Space API is running ❤️",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});