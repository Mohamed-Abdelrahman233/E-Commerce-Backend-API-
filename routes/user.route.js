const {
  getAllUsers,
  getUser,
  addUser,
  updateUser,
  updatePassword,
  updateUserByAdmin,
  deleteMe,
} = require("../controllers/user.controller");
const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const paginate = require("../middlewares/pagination.middleware");
const User = require("../modules/user.module");

router.post("/admin", authanticate, authorize("admin"), addUser("admin"));
router.get("/", authanticate, authorize("admin"), paginate(User), getAllUsers);
router.get("/me", authanticate, getUser);
router.patch("/me", authanticate, updateUser);
router.patch("/me/password", authanticate, updatePassword);
router.delete("/me", authanticate, deleteMe);
router.patch("/:id", authanticate, authorize("admin"), updateUserByAdmin);

module.exports = router;
