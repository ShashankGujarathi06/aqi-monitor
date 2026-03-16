const express = require("express");
const router = express.Router();
const Device = require("../models/Device");

// GET /api/devices — list all devices
router.get("/", async (req, res) => {
  try {
    const devices = await Device.find().sort({ createdAt: -1 });
    res.json({ devices });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/devices — register a new device
router.post("/", async (req, res) => {
  try {
    const { name, deviceId, location, type } = req.body;

    if (!name || !deviceId) {
      return res.status(400).json({ error: "Name and Device ID are required" });
    }

    const existing = await Device.findOne({ deviceId });
    if (existing) {
      return res.status(400).json({ error: "Device ID already exists" });
    }

    const device = await Device.create({
      name,
      deviceId,
      location: location || "",
      type: type || "AQI Sensor",
      addedBy: req.session.userId || null
    });

    res.json({ success: true, device });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/devices/:id/renew — renew a device
router.put("/:id/renew", async (req, res) => {
  try {
    const device = await Device.findByIdAndUpdate(
      req.params.id,
      { status: "online", createdAt: Date.now() },
      { new: true }
    );
    if (!device) return res.status(404).json({ error: "Device not found" });
    res.json({ success: true, device });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/devices/:id — remove a device
router.delete("/:id", async (req, res) => {
  try {
    const device = await Device.findByIdAndDelete(req.params.id);
    if (!device) return res.status(404).json({ error: "Device not found" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
