const ContactMessage = require("../modules/contactMessage.module");

exports.sendMessage = async (req, res) => {
  try {
    const { name, email, phone, message, company } = req.body;

    if (company) return res.status(201).json({ message: "message sent" });

    if (!name || !email || !message)
      return res
        .status(400)
        .json({ message: "name, email and message are required" });

    const msg = await ContactMessage.create({ name, email, phone, message });
    res.status(201).json({ message: "message sent", data: msg });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const filter = {};
    if (req.query.isRead !== undefined)
      filter.isRead = req.query.isRead === "true";

    const messages = await ContactMessage.find(filter).sort("-createdAt");
    res.status(200).json({ data: messages });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true },
    );
    if (!msg) return res.status(404).json({ message: "message not found" });

    res.status(200).json({ message: "marked as read", data: msg });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.updateMessageStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "rejected"].includes(status))
      return res
        .status(400)
        .json({ message: "status must be pending or rejected" });

    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!msg) return res.status(404).json({ message: "message not found" });

    res.status(200).json({ message: "status updated", data: msg });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(req.params.id, {
      isDeleted: true,
      deletedAt: new Date(),
    });
    if (!msg) return res.status(404).json({ message: "message not found" });

    res.status(200).json({ message: "message deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
