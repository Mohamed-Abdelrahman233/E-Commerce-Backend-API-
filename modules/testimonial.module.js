const mongoose = require("mongoose");

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rank: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true },
);

testimonialSchema.pre(/^(find|count)/, function () {
  if (!this.getOptions().withDeleted) this.where({ isDeleted: false });
});

module.exports = mongoose.model("Testimonial", testimonialSchema);