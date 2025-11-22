const mongoose = require('mongoose');

const soilTestSchema = new mongoose.Schema(
  {
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true },
    date: { type: Date, default: Date.now },
    nutrients: {
      N: Number,
      P: Number,
      K: Number,
      pH: Number
    },
    reportImageUrl: String
  },
  { timestamps: true }
);

module.exports = mongoose.model('SoilTest', soilTestSchema);
