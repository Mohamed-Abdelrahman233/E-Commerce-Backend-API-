const SocialLink = require("../modules/SocialLink.module");

exports.getLinks = async (req, res) => {
  try {
    const links = await SocialLink.find({ isActive: true });
    res.status(200).json({ data: links });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.addLink = async (req, res) => {
  try {
    const { platform, url } = req.body;
    if (!platform || !url)
      return res
        .status(400)
        .json({ message: "platform and url are required" });

    const link = await SocialLink.create({ platform, url });
    res.status(201).json({ message: "link added", data: link });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateLink = async (req, res) => {
  try {
    const { platform, url, isActive } = req.body;
    if (
      platform === undefined &&
      url === undefined &&
      isActive === undefined
    )
      return res.status(400).json({ message: "no fields to update" });

    const link = await SocialLink.findByIdAndUpdate(
      req.params.id,
      { platform, url, isActive },
      { new: true, runValidators: true },
    );
    if (!link) return res.status(404).json({ message: "link not found" });

    res.status(200).json({ message: "link updated", data: link });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteLink = async (req, res) => {
  try {
    const link = await SocialLink.findByIdAndUpdate(req.params.id, {
      isDeleted: true,
      deletedAt: new Date(),
    });
    if (!link) return res.status(404).json({ message: "link not found" });

    res.status(200).json({ message: "link deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
