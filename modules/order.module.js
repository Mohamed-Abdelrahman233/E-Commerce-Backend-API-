const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },

        name: { type: String, required: true, trim: true },
        qty: {
          type: Number,
          required: true,
          min: 1,
        },
        price: { type: Number, required: true, min: 0 },
        _id: false,
      },
    ],
    addressId: { type: mongoose.Schema.Types.ObjectId, required: true },
    addressText: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: [
        "pending",
        "preparing",
        "shipped",
        "delivered",
        "rejected",
        "cancelled_by_admin",
        "cancelled_by_user",
        "refund",
      ],
      default: "pending",
    },

    stockRestored: { type: Boolean, default: false },
  },
  { timestamps: true },
);


orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
