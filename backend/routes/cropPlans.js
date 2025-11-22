// backend/routes/cropPlans.js
const express = require("express");
const CropPlan = require("../models/CropPlan");
const Farm = require("../models/Farm");
const authRequired = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

// All crop plan routes require login + farmer role
router.use(authRequired, requireRole(["farmer"]));

/**
 * GET /api/crop-plans?farmId=...
 * - If farmId is provided: return plans for that farm (owned by current user)
 * - Otherwise: return plans across all farms owned by the user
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

    const plans = await CropPlan.find({ farmId: { $in: farmIds } })
      .sort({ createdAt: -1 })
      .lean();

    res.json(plans);
  } catch (err) {
    console.error("GET /crop-plans error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/crop-plans
 * Body: { farmId, suggestedCrops: [String], areaAllocation: { [crop]: area } }
 */
router.post("/", async (req, res) => {
  try {
    const { farmId, suggestedCrops, areaAllocation } = req.body;

    if (!farmId) {
      return res.status(400).json({ message: "farmId is required" });
    }

    const farm = await Farm.findOne({ _id: farmId, ownerId: req.user._id });
    if (!farm) {
      return res.status(404).json({ message: "Farm not found" });
    }

    const plan = await CropPlan.create({
      farmId,
      suggestedCrops: suggestedCrops || [],
      areaAllocation: areaAllocation || {},
    });

    res.status(201).json(plan);
  } catch (err) {
    console.error("POST /crop-plans error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PUT /api/crop-plans/:id
 * Update an existing plan (same body as POST)
 */
router.put("/:id", async (req, res) => {
  try {
    const plan = await CropPlan.findById(req.params.id).populate("farmId");

    if (!plan) {
      return res.status(404).json({ message: "Crop plan not found" });
    }

    if (String(plan.farmId.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not allowed to update" });
    }

    const { suggestedCrops, areaAllocation } = req.body;

    if (suggestedCrops) {
      plan.suggestedCrops = suggestedCrops;
    }
    if (areaAllocation) {
      plan.areaAllocation = areaAllocation;
    }

    await plan.save();

    res.json(plan);
  } catch (err) {
    console.error("PUT /crop-plans/:id error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/crop-plans/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const plan = await CropPlan.findById(req.params.id).populate("farmId");

    if (!plan) {
      return res.status(404).json({ message: "Crop plan not found" });
    }

    if (String(plan.farmId.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not allowed to delete" });
    }

    await CropPlan.deleteOne({ _id: plan._id });

    res.json({ message: "Deleted" });
  } catch (err) {
    console.error("DELETE /crop-plans/:id error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
