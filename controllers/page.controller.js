const Page = require("../modules/Static page.module");

exports.getAllPages = async (req, res) => {
  try {
    const pages = await Page.find();
    res.status(200).json({ data: pages });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getPage = async (req, res) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug });
    if (!page) return res.status(404).json({ message: "page not found" });

    res.status(200).json({ data: page });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.updatePage = async (req, res) => {
  try {
    const { title, content } = req.body;
    if (title === undefined && content === undefined)
      return res.status(400).json({ message: "no fields to update" });
    const page = await Page.findOneAndUpdate(
      { slug: req.params.slug },
      { title, content },
      { new: true, runValidators: true },
    );
    if (!page) return res.status(404).json({ message: "page not found" });
    res.status(200).json({ message: "page updated", data: page });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
