const express = require("express");
const router = express.Router();
const User = require("../models/User");

// GET /api/admins — list all admins/users
router.get("/", async (req, res) => {
  try {
    const admins = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ admins });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/admins — add a new admin
router.post("/", async (req, res) => {
  try {
    const { name, email, role, location } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "Email already exists" });
    }

    const user = await User.create({
      name,
      email,
      password: "admin123", // default password
      role: role || "admin",
      location: location || ""
    });

    res.json({ success: true, admin: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/admins/:id — remove an admin
router.delete("/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
