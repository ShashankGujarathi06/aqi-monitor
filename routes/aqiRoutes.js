const express = require("express");
const AQI = require("./AQI");

const router = express.Router();

// Add AQI data
router.post("/add", async (req, res) => {
  try {
    const data = new AQI(req.body);
    await data.save();
    res.json({ message: "AQI data saved", data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all AQI data
router.get("/", async (req, res) => {
  try {
    const data = await AQI.find().sort({ timestamp: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;