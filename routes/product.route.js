const {
  getProducts,
  productFilter,
  adminProductFilter,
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
const paginate = require("../middlewares/pagination.middleware");
const Product = require("../modules/product.module");

router.get("/", paginate(Product, productFilter), getProducts);
router.get("/new-arrivals", getNewArrivals);
router.get("/best-sellers", getBestSellers);
router.get(
  "/admin/all",
  authanticate,
  authorize("admin"),
  paginate(Product, adminProductFilter),
  getAllProductsAdmin,
);
router.post("/", authanticate, authorize("admin"), upload.single("img"), addProduct);
router.patch("/:id/home-sections", authanticate, authorize("admin"), updateHomeSections);
router.patch("/:id", authanticate, authorize("admin"), upload.single("img"), updateProduct);
router.delete("/:id", authanticate, authorize("admin"), deleteProduct);
router.get("/:slug", getProductBySlug);

module.exports = router;
