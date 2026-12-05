const {
  getProducts,
  getNewArrivals,
  getBestSellers,
  getAllProductsAdmin,
  addProduct,
  updateProduct,
  updateHomeSections,
  deleteProduct,
  getProductBySlug,
} = require("../controllers/product.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { upload } = require("../middlewares/upload.middleware");

router.get("/", getProducts); // public
router.get("/new-arrivals", getNewArrivals); // public
router.get("/best-sellers", getBestSellers); // public
router.get("/admin/all", authanticate, authorize("admin"), getAllProductsAdmin);
router.post("/", authanticate, authorize("admin"), upload.single("img"), addProduct);
router.patch("/:id/home-sections", authanticate, authorize("admin"), updateHomeSections);
router.patch("/:id", authanticate, authorize("admin"), upload.single("img"), updateProduct);
router.delete("/:id", authanticate, authorize("admin"), deleteProduct);
router.get("/:slug", getProductBySlug); // public - MUST stay last

module.exports = router;
