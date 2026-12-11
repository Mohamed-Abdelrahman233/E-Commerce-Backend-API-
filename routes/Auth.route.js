const express = require("express");
const router = express.Router();
const { login } = require("../controllers/auth.controller");
const { addUser } = require("../controllers/user.controller");

router.post("/signup", addUser());
router.post("/login", login);
module.exports = router;
