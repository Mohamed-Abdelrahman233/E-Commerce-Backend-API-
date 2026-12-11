
const mongoose = require("mongoose");

const socialLinkSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      enum: [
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
    },
    url: {
      type: String,
      required: true,
      trim: true,
      match: /^https?:\/\/\S+$/,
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