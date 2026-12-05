const User = require("../modules/user.module");


exports.addAddress = async (req, res) => {
  try {
    const { street, city, governorate } = req.body;
    if (!street || !city) {
      return res.status(400).json({ message: "street and city are required" });
    }
    const user = await User.findById(req.user.id);
    user.addresses.push({
      street,
      city,
      governorate,
      isDefault: user.addresses.length === 0,
    });
    await user.save();
    res.status(201).json({ message: "address added", data: user.addresses });
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};



exports.updateAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.addressId);
    if (!address)
      return res.status(404).json({ message: "address not found" });

    const { street, city, governorate } = req.body;
    if (street !== undefined) address.street = street;
    if (city !== undefined) address.city = city;
    if (governorate !== undefined) address.governorate = governorate;

    await user.save();
    res.status(200).json({ message: "address updated", data: address });
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.addressId);
    if (!address)
      return res.status(404).json({ message: "address not found" });

    const wasDefault = address.isDefault;
    address.deleteOne();
    // if the default address was removed, make the first one default
    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }
    await user.save();
    res.status(200).json({ message: "address deleted", data: user.addresses });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.setDefaultAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.addressId);
    if (!address)
      return res.status(404).json({ message: "address not found" });
    user.addresses.forEach((a) => (a.isDefault = false));
    address.isDefault = true;
    await user.save();
    res
      .status(200)
      .json({ message: "default address updated", data: user.addresses });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};
