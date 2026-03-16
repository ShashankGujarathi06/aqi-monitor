const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  city: { type: String, required: true },
  aqi: { type: Number, required: true },
  status: { type: String, required: true },
  pollutants: {
    pm25: Number,
    pm10: Number,
    co: Number,
    so2: Number,
    no2: Number,
    o3: Number
  },
  searchedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("History", historySchema);
