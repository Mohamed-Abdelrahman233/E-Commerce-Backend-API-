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
        // product name at the time of sale
        name: { type: String, required: true, trim: true },
        qty: {
          type: Number,
          required: true,
          min: [1, "Quantity must be at least 1"],
        },
        price: { type: Number, required: true, min: 0 }, // price at the time of sale
        _id: false,
      },
    ],
    addressId: { type: mongoose.Schema.Types.ObjectId, required: true },
    addressText: { type: String, required: true, trim: true }, // address as a string at order time
    phone: { type: String, required: true, trim: true }, // phone at order time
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
    // true after the stock was given back (cancel / reject / refund), so it happens only once
    stockRestored: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// speed up "my orders" and admin status-filtered lists
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
