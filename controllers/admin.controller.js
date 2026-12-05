const Order = require("../modules/order.module");
const Setting = require("../modules/setting.module");
const Testimonial = require("../modules/testimonial.module");
const ContactMessage = require("../modules/contactMessage.module");

// statuses that never count as a sale
const NOT_SOLD = ["cancelled_by_user", "cancelled_by_admin", "rejected", "refund"];

// sales of one period: orders count, total revenue, per-product breakdown
const getSales = async (from, to) => {
  const orders = await Order.find({
    createdAt: { $gte: from, $lte: to },
    status: { $nin: NOT_SOLD },
  });
  const products = {};
  let revenue = 0;
  for (const order of orders) {
    revenue += order.total;
    for (const item of order.items) {
      const key = item.product.toString();
      if (!products[key])
        products[key] = { product: key, name: item.name, qty: 0, revenue: 0 };
      products[key].qty += item.qty;
      products[key].revenue += item.qty * item.price;
    }
  }
  return { orders: orders.length, revenue, products: Object.values(products) };
};

// read ?from&to= dates or reply with an error response and return null
const getRange = (req, res) => {
  const from = new Date(req.query.from);
  const to = new Date(req.query.to);
  if (isNaN(from) || isNaN(to)) {
    res.status(400).json({ message: "from and to dates are required" });
    return null;
  }
  to.setHours(23, 59, 59, 999); // include the whole "to" day
  return { from, to };
};

// GET /api/admin/reports/sales?from=&to=
exports.salesReport = async (req, res) => {
  try {
    const range = getRange(req, res);
    if (!range) return;
    const sales = await getSales(range.from, range.to);
    res.status(200).json({ data: { ...range, ...sales } });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/admin/reports/compare?from=&to=
// compare the selected period with the one right before it (same length)
exports.compareReport = async (req, res) => {
  try {
    const range = getRange(req, res);
    if (!range) return;

    const length = range.to - range.from;
    const prevTo = new Date(range.from.getTime() - 1);
    const prevFrom = new Date(prevTo.getTime() - length);

    const current = await getSales(range.from, range.to);
    const previous = await getSales(prevFrom, prevTo);

    res.status(200).json({
      data: {
        current: { ...range, ...current },
        previous: { from: prevFrom, to: prevTo, ...previous },
        change: {
          revenue: current.revenue - previous.revenue,
          orders: current.orders - previous.orders,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/admin/dashboard
exports.dashboard = async (req, res) => {
  try {
    const pendingOrders = await Order.countDocuments({ status: "pending" });
    const pendingTestimonials = await Testimonial.countDocuments({
      status: "pending",
    });
    const unreadMessages = await ContactMessage.countDocuments({
      isRead: false,
    });
    res.status(200).json({
      data: { pendingOrders, pendingTestimonials, unreadMessages },
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/admin/settings
exports.getSettings = async (req, res) => {
  try {
    let setting = await Setting.findOne();
    if (!setting) setting = await Setting.create({}); // first run
    res.status(200).json({ data: setting });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// PATCH /api/admin/settings/season
exports.updateSeason = async (req, res) => {
  try {
    const { season } = req.body;
    if (!["summer", "winter", "all"].includes(season))
      return res
        .status(400)
        .json({ message: "season must be summer, winter or all" });

    let setting = await Setting.findOne();
    if (!setting) setting = new Setting();
    setting.currentSeason = season;
    await setting.save();
    res.status(200).json({ message: "season updated", data: setting });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
