const mongoose = require("mongoose");

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Question is required"],
      trim: true,
    },
    answer: {
      type: String,
      required: [true, "Answer is required"],
      trim: true,
    },
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true },
);

faqSchema.pre(/^(find|count)/, function () {
  if (!this.getOptions().withDeleted) this.where({ isDeleted: false });
});

module.exports = mongoose.model("FAQ", faqSchema);
