const User = require("../modules/user.module");
const Product = require("../modules/product.module");
// needed to check product ids in mergeCart
const mongoose = require("mongoose");

// build the response item: old vs current price + availability flags
// (product becomes null when it is deleted or hidden)
const cartItemResponse = (item) => {
  const p = item.product;
  const base = {
    qty: item.qty,
    priceAtAdd: item.price,
  };
  if (!p) {
    return { ...base, isDeleted: true, isAvailable: false, inStock: false };
  }
  const product = {
    _id: p._id,
    name: p.name,
    slug: p.slug,
    img: p.img,
    price: p.price,
  };
  if (p.qty <= 3) product.stock = p.qty; // show stock only when 3 or less
  return {
    ...base,
    product,
    isPriceChanged: p.price !== item.price,
    isDeleted: false,
    isAvailable: p.isAvailable,
    inStock: p.qty > 0,
  };
};

// GET /api/cart
exports.getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("cart.product");
    res.status(200).json({ data: user.cart.map(cartItemResponse) });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/cart  body: { productId, qty }
exports.addToCart = async (req, res) => {
  try {
    const { productId, qty } = req.body;
    if (!productId)
      return res.status(400).json({ message: "productId is required" });
    // qty must be a whole number, default 1
    if (qty !== undefined && (!Number.isInteger(qty) || qty < 1))
      return res
        .status(400)
        .json({ message: "qty must be a whole number, 1 or more" });
    const amount = qty || 1;

    const product = await Product.findById(productId);
    if (!product || !product.isAvailable)
      return res.status(404).json({ message: "product not found" });

    const user = await User.findById(req.user.id);
    const existing = user.cart.find(
      (i) => i.product.toString() === productId,
    );
    if (existing) {
      // keep the price saved when the item was first added
      existing.qty += amount;
    } else {
      user.cart.push({
        product: productId,
        qty: amount,
        price: product.price,
      });
    }
    await user.save();
    res.status(201).json({ message: "added to cart", data: user.cart });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PATCH /api/cart/:productId  body: { qty }
exports.updateCartItem = async (req, res) => {
  try {
    const { qty } = req.body;
    if (!Number.isInteger(qty) || qty < 1)
      return res
        .status(400)
        .json({ message: "qty must be a whole number, 1 or more" });

    const user = await User.findById(req.user.id);
    const item = user.cart.find(
      (i) => i.product.toString() === req.params.productId,
    );
    if (!item)
      return res.status(404).json({ message: "item not in cart" });

    item.qty = qty;
    await user.save();
    res.status(200).json({ message: "cart updated", data: user.cart });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// DELETE /api/cart/:productId
exports.removeCartItem = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const item = user.cart.find(
      (i) => i.product.toString() === req.params.productId,
    );
    if (!item)
      return res.status(404).json({ message: "item not in cart" });

    user.cart = user.cart.filter(
      (i) => i.product.toString() !== req.params.productId,
    );
    await user.save();
    res.status(200).json({ message: "item removed", data: user.cart });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/cart/merge  body: { items: [{ productId, qty }] }
// guest cart merge after login - price always comes from the DB
exports.mergeCart = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items))
      return res.status(400).json({ message: "items must be an array" });

    const user = await User.findById(req.user.id);
    for (const item of items) {
      // skip items with a bad id or a bad qty
      if (!mongoose.isValidObjectId(item.productId)) continue;
      if (!Number.isInteger(item.qty) || item.qty < 1) continue;
      const product = await Product.findById(item.productId);
      if (!product || !product.isAvailable) continue; // skip bad products
      const existing = user.cart.find(
        (i) => i.product.toString() === item.productId,
      );
      if (existing) {
        // keep the price saved when the item was first added
        existing.qty += item.qty;
      } else {
        user.cart.push({
          product: item.productId,
          qty: item.qty,
          price: product.price,
        });
      }
    }
    await user.save();
    res.status(200).json({ message: "cart merged", data: user.cart });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
