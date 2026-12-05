exports.authorize = (...allowedRoles) => {
  return (req, res, next) => {
    const myUser = req.user;
    if (!allowedRoles.includes(myUser.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
};
