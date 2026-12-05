const express = require("express");
const router = express.Router();
const { login } = require("../controllers/auth.controller");
const { addUser } = require("../controllers/user.controller");
// brute force protection
const { loginLimiter, signupLimiter } = require("../middlewares/rateLimit.middleware");

router.post("/signup", signupLimiter, addUser()); // role is always customer
router.post("/login", loginLimiter, login);
module.exports = router;
