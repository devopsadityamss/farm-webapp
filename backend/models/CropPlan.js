const mongoose = require('mongoose');

const cropPlanSchema = new mongoose.Schema(
  {
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true },
    suggestedCrops: [String],
    areaAllocation: {} // e.g. { Cotton: 5, Wheat: 3 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('CropPlan', cropPlanSchema);
