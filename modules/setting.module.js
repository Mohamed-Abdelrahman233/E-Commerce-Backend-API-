const mongoose = require("mongoose");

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
