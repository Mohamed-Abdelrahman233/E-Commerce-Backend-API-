const jwt = require("jsonwebtoken");
const User = require("../modules/user.module");

const signToken = (user) => {
  return jwt.sign(
    { id: user._id, name: user.name, role: user.role },
    process.env.SECRET_KEY,
    { expiresIn: process.env.JWT_EXPIRES_IN },
  );
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "email and password are required" });
    }
    const myUser = await User.findOne({ email }).select("+password");
    if (!myUser) {
      return res
        .status(401)
        .json({ message: "email or password is not correct" });
    }
    const isCorrect = await myUser.comparePassword(password);
    if (!isCorrect) {
      return res
        .status(401)
        .json({ message: "email or password is not correct" });
    }
    const token = signToken(myUser);
    res.status(200).json({ message: "access token", data: token });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};
