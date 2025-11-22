// backend/routes/soilTests.js
const express = require("express");
const SoilTest = require("../models/SoilTest");
const Farm = require("../models/Farm");
const authRequired = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

// All soil test routes require login + farmer role
router.use(authRequired, requireRole(["farmer"]));

/**
 * GET /api/soil-tests?farmId=...
 * - If farmId is provided, return tests for that farm (owned by current user)
 * - Otherwise, return tests for all of the user’s farms
 */
router.get("/", async (req, res) => {
  try {
    const { farmId } = req.query;

    let farmIds = [];

    if (farmId) {
      const farm = await Farm.findOne({
        _id: farmId,
        ownerId: req.user._id,
      });

      if (!farm) {
        return res.status(404).json({ message: "Farm not found" });
      }

      farmIds = [farm._id];
    } else {
      const farms = await Farm.find({ ownerId: req.user._id }).select("_id");
      farmIds = farms.map((f) => f._id);
    }

    const tests = await SoilTest.find({ farmId: { $in: farmIds } })
      .sort({ date: -1 })
      .lean();

    res.json(tests);
  } catch (err) {
    console.error("GET /soil-tests error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/soil-tests
 * Body: { farmId, date?, nutrients: { N, P, K, pH }, reportImageUrl? }
 */
router.post("/", async (req, res) => {
  try {
    const { farmId, date, nutrients, reportImageUrl } = req.body;

    if (!farmId) {
      return res.status(400).json({ message: "farmId is required" });
    }

    const farm = await Farm.findOne({ _id: farmId, ownerId: req.user._id });
    if (!farm) {
      return res.status(404).json({ message: "Farm not found" });
    }

    const test = await SoilTest.create({
      farmId,
      date: date || undefined,
      nutrients: nutrients || {},
      reportImageUrl: reportImageUrl || undefined,
    });

    res.status(201).json(test);
  } catch (err) {
    console.error("POST /soil-tests error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/soil-tests/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const test = await SoilTest.findById(req.params.id).populate("farmId");

    if (!test) {
      return res.status(404).json({ message: "Soil test not found" });
    }

    if (String(test.farmId.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not allowed to delete" });
    }

    await SoilTest.deleteOne({ _id: test._id });

    res.json({ message: "Deleted" });
  } catch (err) {
    console.error("DELETE /soil-tests/:id error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
