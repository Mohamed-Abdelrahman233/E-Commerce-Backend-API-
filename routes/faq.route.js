const {
  getFaqs,
  addFaq,
  updateFaq,
  deleteFaq,
} = require("../controllers/faq.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.get("/", getFaqs); // public
router.post("/", authanticate, authorize("admin"), addFaq);
router.patch("/:id", authanticate, authorize("admin"), updateFaq);
router.delete("/:id", authanticate, authorize("admin"), deleteFaq);

module.exports = router;
