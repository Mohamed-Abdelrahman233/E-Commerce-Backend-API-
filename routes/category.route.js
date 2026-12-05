const {
  getCategories,
  getAllCategoriesAdmin,
  getCategoryBySlug,
  addCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/Category.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { upload } = require("../middlewares/upload.middleware");

router.get("/", getCategories); 
router.get("/admin/all", authanticate, authorize("admin"), getAllCategoriesAdmin);
router.get("/:slug", getCategoryBySlug); 
router.post("/", authanticate, authorize("admin"), upload.single("img"), addCategory);
router.patch("/:id", authanticate, authorize("admin"), upload.single("img"), updateCategory);
router.delete("/:id", authanticate, authorize("admin"), deleteCategory);

module.exports = router;
