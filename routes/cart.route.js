const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  mergeCart,
} = require("../controllers/cart.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");

router.get("/", authanticate, getCart);
router.post("/", authanticate, addToCart);
router.post("/merge", authanticate, mergeCart);
router.patch("/:productId", authanticate, updateCartItem);
router.delete("/:productId", authanticate, removeCartItem);

module.exports = router;
