const {
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} = require("../controllers/address.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");

router.post("/", authanticate, addAddress);
router.patch("/:addressId/default", authanticate, setDefaultAddress);
router.patch("/:addressId", authanticate, updateAddress);
router.delete("/:addressId", authanticate, deleteAddress);

module.exports = router;
