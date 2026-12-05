const mongoose = require("mongoose");

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email is invalid"],
    },
    phone: { type: String, trim: true },
    message: {
      type: String,
      required: [true, "Message is required"],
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
