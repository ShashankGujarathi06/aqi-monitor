const mongoose = require("mongoose");

const AQISchema = new mongoose.Schema({
  location: {
    lat: Number,
    lng: Number
  },
  pm25: Number,
  pm10: Number,
  temperature: Number,
  humidity: Number,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("AQI", AQISchema);