const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  deviceId: { type: String, required: true, unique: true },
  location: { type: String, default: "" },
  type: { type: String, enum: ["AQI Sensor", "PM2.5 Monitor", "Weather Station", "Multi-Pollutant"], default: "AQI Sensor" },
  status: { type: String, enum: ["online", "expiring", "offline"], default: "online" },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Device", deviceSchema);
