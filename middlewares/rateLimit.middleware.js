const { rateLimit } = require("express-rate-limit");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: { message: "too many attempts, try again later" },
});


const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: { message: "too many attempts, try again later" },
});

module.exports = { loginLimiter, signupLimiter };
