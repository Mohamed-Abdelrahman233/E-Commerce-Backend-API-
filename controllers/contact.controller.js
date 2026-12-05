const ContactMessage = require("../modules/contactMessage.module");

// simple attempts limit: max 3 messages per hour per ip
const hits = new Map(); // ip -> [timestamps]
const WINDOW_MS = 60 * 60 * 1000;
const MAX_HITS = 3;
const isRateLimited = (ip) => {
  const now = Date.now();
  const times = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  times.push(now);
  hits.set(ip, times);
  return times.length > MAX_HITS;
};

// POST /api/contact [public]
// "company" is a hidden field only bots fill (honeypot)
exports.sendMessage = async (req, res) => {
  try {
    const { name, email, phone, message, company } = req.body;

    // bot detected -> fake success, save nothing
    if (company) return res.status(201).json({ message: "message sent" });

    if (!name || !email || !message)
      return res
        .status(400)
        .json({ message: "name, email and message are required" });

    if (isRateLimited(req.ip))
      return res
        .status(429)
        .json({ message: "too many messages, try again later" });

    const msg = await ContactMessage.create({ name, email, phone, message });
    res.status(201).json({ message: "message sent", data: msg });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// GET /api/contact [admin] optional ?isRead=false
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

// PATCH /api/contact/:id/read [admin]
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

// PATCH /api/contact/:id/status [admin] pending or rejected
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

// DELETE /api/contact/:id [admin] soft delete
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
