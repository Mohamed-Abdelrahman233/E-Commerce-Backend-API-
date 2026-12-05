const {
  getAllUsers,
  getUser,
  addUser,
  updateUser,
  updatePassword,
  deleteMe,
} = require("../controllers/user.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.post("/admin", authanticate, authorize("admin"), addUser("admin"));
router.get("/", authanticate, authorize("admin"), getAllUsers);
router.get("/me", authanticate, getUser);
router.patch("/me", authanticate, updateUser);
router.patch("/me/password", authanticate, updatePassword);
router.delete("/me", authanticate, deleteMe);

module.exports = router;
