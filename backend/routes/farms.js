// backend/routes/farms.js
const express = require("express");
const authRequired = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/authMiddleware");
const Farm = require("../models/Farm");

const router = express.Router();

// Require login + farmer role
router.use(authRequired, requireRole(["farmer"]));

/**
 * GET /api/farms
 * Return all farms owned by logged-in user
 */
router.get("/", async (req, res) => {
  try {
    const farms = await Farm.find({ ownerId: req.user._id }).sort("createdAt");
    res.json(farms);
  } catch (err) {
    console.error("Get farms error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/farms
 * Create new farm for this user
 */
router.post("/", async (req, res) => {
  try {
    const { farmName, area, location } = req.body;

    const farm = await Farm.create({
      farmName,
      area,
      location,
      ownerId: req.user._id,
    });

    res.status(201).json(farm);
  } catch (err) {
    console.error("Create farm error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/farms/:id
 * Fetch one farm owned by current user
 */
router.get("/:id", async (req, res) => {
  try {
    const farm = await Farm.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
    });

    if (!farm) {
      return res.status(404).json({ message: "Farm not found" });
    }

    res.json(farm);
  } catch (err) {
    console.error("Get farm by ID error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/farms/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const farm = await Farm.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
    });

    if (!farm) {
      return res.status(404).json({ message: "Farm not found" });
    }

    await farm.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) {
    console.error("Delete farm error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
