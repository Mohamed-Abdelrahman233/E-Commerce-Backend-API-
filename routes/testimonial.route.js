const {
  addTestimonial,
  getTestimonials,
  getAllTestimonialsAdmin,
  updateTestimonialStatus,
  deleteTestimonial,
} = require("../controllers/testimonial.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.post("/", authanticate, addTestimonial);
router.get("/", getTestimonials); // public - accepted only
router.get("/admin/all", authanticate, authorize("admin"), getAllTestimonialsAdmin);
router.patch("/:id/status", authanticate, authorize("admin"), updateTestimonialStatus);
router.delete("/:id", authanticate, authorize("admin"), deleteTestimonial);

module.exports = router;
