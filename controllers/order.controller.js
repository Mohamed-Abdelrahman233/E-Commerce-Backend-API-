const Order = require("../modules/order.module");
const User = require("../modules/user.module");
const Product = require("../modules/product.module");

const restoreStock = async (order) => {
  if (order.stockRestored) return;
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { qty: item.qty },
    });
  }
  order.stockRestored = true;
};

exports.checkout = async (req, res) => {
  try {
    const { addressId } = req.body;
    const user = await User.findById(req.user.id);

    if (user.cart.length === 0)
      return res.status(400).json({ message: "cart is empty" });

    const address = user.addresses.id(addressId);
    if (!address)
      return res.status(400).json({ message: "address not found" });
    const products = [];
    for (const item of user.cart) {
      const product = await Product.findById(item.product);
      if (!product || !product.isAvailable)
        return res.status(400).json({
          code: "PRODUCT_UNAVAILABLE",
          message: "product not available",
        });
      if (product.qty < item.qty)
        return res.status(400).json({
          code: "OUT_OF_STOCK",
          message: `not enough stock for ${product.name}`,
        });
      products.push(product);
    }

    if (Array.isArray(req.body.acknowledgedPrices)) {
      const changed = [];
      for (let i = 0; i < user.cart.length; i++) {
        const ack = req.body.acknowledgedPrices.find(
          (a) => a.productId === user.cart[i].product.toString(),
        );
        if (ack && ack.price !== products[i].price)
          changed.push({
            productId: products[i]._id,
            name: products[i].name,
            price: products[i].price,
          });
      }
      if (changed.length)
        return res.status(409).json({ code: "PRICE_CHANGED", items: changed });
    }

    const taken = [];
    const items = [];
    let total = 0;
    for (let i = 0; i < user.cart.length; i++) {
      const item = user.cart[i];
      const product = products[i];
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, isAvailable: true, qty: { $gte: item.qty } },
        { $inc: { qty: -item.qty } },
        { new: true },
      );
      if (!updated) {

        for (const t of taken) {
          await Product.findByIdAndUpdate(t.product, {
            $inc: { qty: t.qty },
          });
        }
        return res.status(400).json({
          code: "OUT_OF_STOCK",
          message: `not enough stock for ${product.name}`,
        });
      }
      taken.push({ product: item.product, qty: item.qty });
      items.push({
        product: product._id,
        name: product.name,
        qty: item.qty,
        price: product.price,
      });
      total += product.price * item.qty;
    }

    let order;
    try {
      order = await Order.create({
        user: user._id,
        items,
        addressId: address._id,
        addressText: [address.street, address.city, address.governorate]
          .filter(Boolean)
          .join(", "),
        phone: user.phone,
        total,
      });
    } catch (err) {

      for (const t of taken) {
        await Product.findByIdAndUpdate(t.product, {
          $inc: { qty: t.qty },
        });
      }
      throw err;
    }

    user.cart = [];
    await user.save();

    res.status(201).json({ message: "order placed", data: order });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort("-createdAt");
    res.status(200).json({ results: orders.length, data: orders });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order)
      return res.status(404).json({ message: "order not found" });
    if (
      req.user.role !== "admin" &&
      order.user.toString() !== req.user.id
    )
      return res.status(403).json({ message: "not your order" });

    res.status(200).json({ data: order });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!order)
      return res.status(404).json({ message: "order not found" });

    if (!["pending", "preparing"].includes(order.status))
      return res.status(400).json({
        message: `cannot cancel an order in status: ${order.status}`,
      });
    order.status = "cancelled_by_user";
    await restoreStock(order);
    await order.save();
    res.status(200).json({ message: "order cancelled", data: order });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.orderFilter = (req) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  return filter;
};

exports.getAllOrders = async (req, res) => {
  try {
    res.status(200).json(res.paginatedResults);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = [
      "pending",
      "preparing",
      "shipped",
      "delivered",
      "rejected",
      "cancelled_by_admin",
      "cancelled_by_user",
      "refund",
    ];
    if (!allowed.includes(status))
      return res.status(400).json({ message: "invalid status" });

    const order = await Order.findById(req.params.id);
    if (!order)
      return res.status(404).json({ message: "order not found" });

    order.status = status;
    if (["cancelled_by_user", "cancelled_by_admin", "rejected", "refund"].includes(status))
      await restoreStock(order);
    await order.save();
    res.status(200).json({ message: "status updated", data: order });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
