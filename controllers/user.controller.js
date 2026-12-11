const User = require("../modules/user.module");
const bcrypt = require("bcrypt");

exports.addUser = (role) => {
  return async (req, res) => {
    try {
      const { name, email, phone, password } = req.body;
      if (!name || !email || !phone || !password) {
        return res.status(400).json({ message: "name, email, phone and password are required" });
      }
      const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
      if (existingUser) {
        return res.status(409).json({ message: ` مستخدم بالفعل` });
      }
      const myUser = await User.create({ name, email, phone, password, role });
      myUser.password = undefined;
      res.status(201).json({
        message: "user added",
        data: myUser,
      });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: ` مستخدم بالفعل` });
      }
      res.status(400).json({ message: err.message });
    }
  };
};


exports.getUser = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.user.id, isDeleted: false });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ data: user });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.getAllUsers = async (req, res) => {
  try {
    res.status(200).json(res.paginatedResults);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};



exports.updateUser = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    if (name === undefined && email === undefined && phone === undefined) {
      return res.status(400).json({ message: "no fields to update" });
    }
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email, phone },
      { new: true, runValidators: true },
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User updated", data: user });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(409).json({ message: `This ${field} is already in use` });
    }
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};



exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "current and new password are required" });
    }
    const user = await User.findById(req.user.id).select("+password");
    const isCorrect = await user.comparePassword(currentPassword);
    if (!isCorrect) {
      return res
        .status(401)
        .json({ message: "current password is not correct" });
    }
    user.password = newPassword;
    await user.save();
    res.status(200).json({ message: "password updated" });
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};



exports.updateUserByAdmin = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (
      name === undefined &&
      email === undefined &&
      phone === undefined &&
      password === undefined
    ) {
      return res.status(400).json({ message: "no fields to update" });
    }
    const updates = { name, email, phone };
    if (password !== undefined)
      updates.password = await bcrypt.hash(password, 12);
    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User updated", data: user });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(409).json({ message: `This ${field} is already in use` });
    }
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};



exports.deleteMe = async (req, res) => {
  try {

    await User.findByIdAndUpdate(req.user.id, {
      isDeleted: true,
      deletedAt: new Date(),
      email: "deleted-" + req.user._id + "-" + req.user.email,
      phone: "deleted-" + req.user._id,
    });
    res.status(200).json({ message: "Your account has been deleted" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};