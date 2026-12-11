const {
  checkout,
  getMyOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  orderFilter,
  updateOrderStatus,
} = require("../controllers/order.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const paginate = require("../middlewares/pagination.middleware");
const Order = require("../modules/order.module");

router.post("/", authanticate, checkout);
router.get("/my", authanticate, getMyOrders);
router.get("/:id", authanticate, getOrder);
router.patch("/:id/cancel", authanticate, cancelOrder);
router.get(
  "/",
  authanticate,
  authorize("admin"),
  paginate(Order, orderFilter),
  getAllOrders,
);
router.patch("/:id/status", authanticate, authorize("admin"), updateOrderStatus);

module.exports = router;
