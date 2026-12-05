const {
  salesReport,
  compareReport,
  dashboard,
  getSettings,
  updateSeason,
} = require("../controllers/admin.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.get("/reports/sales", authanticate, authorize("admin"), salesReport);
router.get("/reports/compare", authanticate, authorize("admin"), compareReport);
router.get("/dashboard", authanticate, authorize("admin"), dashboard);
router.get("/settings", authanticate, authorize("admin"), getSettings);
router.patch("/settings/season", authanticate, authorize("admin"), updateSeason);

module.exports = router;
