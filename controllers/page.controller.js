const Page = require("../modules/Static page.module");

// GET /api/pages [admin] list the three pages
exports.getAllPages = async (req, res) => {
  try {
    const pages = await Page.find();
    res.status(200).json({ data: pages });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/pages/:slug [public]
exports.getPage = async (req, res) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug });
    if (!page) return res.status(404).json({ message: "page not found" });

    res.status(200).json({ data: page });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// PATCH /api/pages/:slug [admin] title and content only
exports.updatePage = async (req, res) => {
  try {
    const updates = {};
    if (req.body.title !== undefined) updates.title = req.body.title;
    if (req.body.content !== undefined) updates.content = req.body.content;
    if (Object.keys(updates).length === 0)
      return res.status(400).json({ message: "no fields to update" });

    const page = await Page.findOneAndUpdate(
      { slug: req.params.slug },
      updates,
      { new: true, runValidators: true },
    );
    if (!page) return res.status(404).json({ message: "page not found" });

    res.status(200).json({ message: "page updated", data: page });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
