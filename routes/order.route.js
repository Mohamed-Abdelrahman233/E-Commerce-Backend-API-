const {
  checkout,
  getMyOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/order.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.post("/", authanticate, checkout);
router.get("/my", authanticate, getMyOrders); // keep before /:id
router.get("/:id", authanticate, getOrder);
router.patch("/:id/cancel", authanticate, cancelOrder);
router.get("/", authanticate, authorize("admin"), getAllOrders);
router.patch("/:id/status", authanticate, authorize("admin"), updateOrderStatus);

module.exports = router;
