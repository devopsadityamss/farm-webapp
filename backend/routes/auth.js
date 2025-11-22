// backend/routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authRequired = require("../middleware/authMiddleware");

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

function toSafeUser(user) {
  return {
    _id: user._id,
    email: user.email,
    displayName: user.displayName,
    roles: user.roles || [],
    activeRole: user.activeRole || null,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { email, password, displayName } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      passwordHash,
      displayName,
      roles: [], // user will choose roles after signup
      activeRole: null,
    });

    const token = signToken(user._id);
    res.json({ token, user: toSafeUser(user) });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Invalid email or password" });
    }

    const token = signToken(user._id);
    res.json({ token, user: toSafeUser(user) });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/auth/me
router.get("/me", authRequired, (req, res) => {
  res.json({ user: toSafeUser(req.user) });
});

// PUT /api/auth/roles  { roles: ['farmer','worker', ...] }
router.put("/roles", authRequired, async (req, res) => {
  try {
    const roles = Array.isArray(req.body.roles) ? req.body.roles : [];

    const allowedRoles = ["farmer", "worker", "trader"];
    const cleaned = [...new Set(roles.filter((r) => allowedRoles.includes(r)))];

    if (cleaned.length === 0) {
      return res
        .status(400)
        .json({ message: "At least one valid role is required" });
    }

    req.user.roles = cleaned;

    // adjust activeRole if needed
    if (!cleaned.includes(req.user.activeRole)) {
      req.user.activeRole = cleaned[0];
    }

    await req.user.save();
    res.json({ user: toSafeUser(req.user) });
  } catch (err) {
    console.error("Update roles error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/auth/active-role  { role: 'farmer' }
router.put("/active-role", authRequired, async (req, res) => {
  try {
    const { role } = req.body;

    if (!req.user.roles.includes(role)) {
      return res
        .status(400)
        .json({ message: "User does not have this role" });
    }

    req.user.activeRole = role;
    await req.user.save();

    res.json({ user: toSafeUser(req.user) });
  } catch (err) {
    console.error("Update activeRole error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
