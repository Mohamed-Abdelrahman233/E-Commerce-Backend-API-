const {
  sendMessage,
  getMessages,
  markAsRead,
  updateMessageStatus,
  deleteMessage,
} = require("../controllers/contact.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.post("/", sendMessage); // public
router.get("/", authanticate, authorize("admin"), getMessages);
router.patch("/:id/read", authanticate, authorize("admin"), markAsRead);
router.patch("/:id/status", authanticate, authorize("admin"), updateMessageStatus);
router.delete("/:id", authanticate, authorize("admin"), deleteMessage);

module.exports = router;
