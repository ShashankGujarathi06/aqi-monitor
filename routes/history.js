const express = require("express");
const router = express.Router();
const History = require("../models/History");

// GET /api/history — get AQI history records
router.get("/", async (req, res) => {
  try {
    const records = await History.find().sort({ date: -1 }).limit(50);
    res.json({ records });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/history — save AQI search to history
router.post("/", async (req, res) => {
  try {
    const { city, aqi, status, pollutants } = req.body;

    if (!city || aqi === undefined) {
      return res.status(400).json({ error: "City and AQI are required" });
    }

    const record = await History.create({
      city,
      aqi,
      status: status || "Unknown",
      pollutants: pollutants || {},
      searchedBy: req.session.userId || null
    });

    res.json({ success: true, record });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
