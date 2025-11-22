const mongoose = require('mongoose');

const farmSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmName: { type: String, required: true },
    area: { type: Number },
    location: {
      lat: Number,
      lng: Number
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Farm', farmSchema);
