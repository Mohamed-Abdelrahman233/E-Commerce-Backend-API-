const {
  getAllPages,
  getPage,
  updatePage,
} = require("../controllers/page.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.get("/", authanticate, authorize("admin"), getAllPages);
router.get("/:slug", getPage); // public
router.patch("/:slug", authanticate, authorize("admin"), updatePage);

module.exports = router;
