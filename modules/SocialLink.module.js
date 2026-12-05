// modules/socialLink.module.js
const mongoose = require("mongoose");

const socialLinkSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: [true, "Platform is required"],
      lowercase: true,
      trim: true,
      enum: {
        values: [
          "facebook",
          "instagram",
          "x",
          "youtube",
          "tiktok",
          "linkedin",
          "whatsapp",
          "telegram",
          "snapchat",
        ],
        message: "Platform is not supported",
      },
    },
    url: {
      type: String,
      required: [true, "URL is required"],
      trim: true,
      match: [/^https?:\/\/\S+$/, "URL must start with http:// or https://"],
    },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true },
);

socialLinkSchema.pre(/^(find|count)/, function () {
  if (!this.getOptions().withDeleted) this.where({ isDeleted: false });
});

module.exports = mongoose.model("SocialLink", socialLinkSchema);