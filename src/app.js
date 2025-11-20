const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./config/db");
require("./models/resume");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const resumeRoutes = require("./routes/resumeRoutes");
app.use("/api/resume", resumeRoutes);
// Test Route
app.get("/test", (req, res) => {
  res.send("Welcome to the SocialFolio Backend!");
});

// Database Sync
sequelize.authenticate()
  .then(() => {
    console.log("DB connected");
    return sequelize.sync(); // create tables if not exists
  })
  .then(() => {
    console.log("Models synced");
    app.listen(4000, () => console.log("Server running on port 4000"));
  })
  .catch((err) => console.log("DB Error:", err));

module.exports = app;
