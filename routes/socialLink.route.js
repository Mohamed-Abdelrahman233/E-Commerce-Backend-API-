const {
  getLinks,
  addLink,
  updateLink,
  deleteLink,
} = require("../controllers/socialLink.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.get("/", getLinks); // public
router.post("/", authanticate, authorize("admin"), addLink);
router.patch("/:id", authanticate, authorize("admin"), updateLink);
router.delete("/:id", authanticate, authorize("admin"), deleteLink);

module.exports = router;
