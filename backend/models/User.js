// backend/models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    displayName: { type: String },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },

    // ⭐ multiple roles supported
    // e.g. ["farmer", "worker", "trader"]
    roles: {
      type: [String],
      default: [],
    },

    // Which role the user is currently using in the UI
    activeRole: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
