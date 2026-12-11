const User = require("../modules/user.module");
const Product = require("../modules/product.module");

const mongoose = require("mongoose");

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
  if (p.qty <= 3) product.stock = p.qty;
  return {
    ...base,
    product,
    isPriceChanged: p.price !== item.price,
    isDeleted: false,
    isAvailable: p.isAvailable,
    inStock: p.qty > 0,
  };
};

exports.getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("cart.product");
    res.status(200).json({ data: user.cart.map(cartItemResponse) });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, qty } = req.body;
    if (!productId)
      return res.status(400).json({ message: "productId is required" });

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

exports.validateCart = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items))
      return res.status(400).json({ message: "items must be an array" });

    const data = [];
    for (const item of items) {
      if (!mongoose.isValidObjectId(item.productId)) {
        data.push({
          productId: item.productId,
          isDeleted: true,
          isAvailable: false,
          inStock: false,
        });
        continue;
      }
      const product = await Product.findById(item.productId);
      if (!product) {
        data.push({
          productId: item.productId,
          isDeleted: true,
          isAvailable: false,
          inStock: false,
        });
        continue;
      }
      data.push({
        productId: product._id,
        name: product.name,
        slug: product.slug,
        img: product.img,
        price: product.price,
        qty: item.qty,
        stock: product.qty,
        isDeleted: false,
        isAvailable: product.isAvailable,
        inStock: product.qty > 0,
        enoughStock: product.qty >= item.qty,
        priceChanged:
          item.lastSeenPrice !== undefined &&
          item.lastSeenPrice !== product.price,
        lastSeenPrice: item.lastSeenPrice,
      });
    }
    res.status(200).json({ data });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};



exports.mergeCart = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items))
      return res.status(400).json({ message: "items must be an array" });

    const user = await User.findById(req.user.id);
    for (const item of items) {

      if (!mongoose.isValidObjectId(item.productId)) continue;
      if (!Number.isInteger(item.qty) || item.qty < 1) continue;
      const product = await Product.findById(item.productId);
      if (!product || !product.isAvailable) continue;
      const existing = user.cart.find(
        (i) => i.product.toString() === item.productId,
      );
      if (existing) {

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
