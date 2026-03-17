const mongoose = require("mongoose");

const AQISchema = new mongoose.Schema({
  placeName: { type: String, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  pm25: { type: Number, required: true },
  pm10: Number,
  temperature: Number,
  humidity: Number,
  aqi: { type: Number, required: true },
  status: { type: String, required: true },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("AQI", AQISchema);