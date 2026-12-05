const mongoose = require("mongoose");

// one document only: the store settings (current active season)
const settingSchema = new mongoose.Schema(
  {
    currentSeason: {
      type: String,
      enum: ["summer", "winter", "all"],
      default: "all",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Setting", settingSchema);
