const express = require("express");
const AQI = require("./AQI");
const router = express.Router();

// Calculate AQI from PM2.5 using US EPA breakpoints
function calculateAQI(pm25) {
  const breakpoints = [
    { lo: 0,    hi: 12,    aqiLo: 0,   aqiHi: 50  },
    { lo: 12.1, hi: 35.4,  aqiLo: 51,  aqiHi: 100 },
    { lo: 35.5, hi: 55.4,  aqiLo: 101, aqiHi: 150 },
    { lo: 55.5, hi: 150.4, aqiLo: 151, aqiHi: 200 },
    { lo: 150.5,hi: 250.4, aqiLo: 201, aqiHi: 300 },
    { lo: 250.5,hi: 500.4, aqiLo: 301, aqiHi: 500 }
  ];

  for (const bp of breakpoints) {
    if (pm25 >= bp.lo && pm25 <= bp.hi) {
      return Math.round(((bp.aqiHi - bp.aqiLo) / (bp.hi - bp.lo)) * (pm25 - bp.lo) + bp.aqiLo);
    }
  }
  return pm25 > 500 ? 500 : 0;
}

function getAQIStatus(aqi) {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Poor";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Severe";
  return "Hazardous";
}

// POST /api/aqi/submit — authenticated users submit a reading
router.post("/submit", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: "You must be logged in to submit readings" });
    }

    const { placeName, lat, lng, pm25, pm10, temperature, humidity } = req.body;

    if (!placeName || lat === undefined || lng === undefined || pm25 === undefined) {
      return res.status(400).json({ error: "Place name, coordinates, and PM2.5 are required" });
    }

    const aqi = calculateAQI(pm25);
    const status = getAQIStatus(aqi);

    const record = await AQI.create({
      placeName,
      location: { lat, lng },
      pm25,
      pm10: pm10 || null,
      temperature: temperature || null,
      humidity: humidity || null,
      aqi,
      status,
      submittedBy: req.session.userId
    });

    res.json({ success: true, record });
  } catch (err) {
    console.error("AQI submit error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/aqi — public, get all crowd-sourced readings
router.get("/", async (req, res) => {
  try {
    const data = await AQI.find()
      .populate("submittedBy", "name")
      .sort({ timestamp: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/aqi/my — authenticated, get logged-in user's submissions
router.get("/my", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not logged in" });
    }

    const data = await AQI.find({ submittedBy: req.session.userId })
      .sort({ timestamp: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;