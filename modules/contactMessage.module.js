const mongoose = require("mongoose");

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: /^\S+@\S+\.\S+$/,
    },
    phone: { type: String, trim: true },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    isRead: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["pending", "rejected"],
      default: "pending",
    },
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true },
);

contactMessageSchema.pre(/^(find|count)/, function () {
  if (!this.getOptions().withDeleted) this.where({ isDeleted: false });
});

module.exports = mongoose.model("ContactMessage", contactMessageSchema);
