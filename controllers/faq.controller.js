const FAQ = require("../modules/FAQ.module");

// GET /api/faqs [public]
exports.getFaqs = async (req, res) => {
  try {
    const faqs = await FAQ.find();
    res.status(200).json({ data: faqs });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/faqs [admin] body: { question, answer }
exports.addFaq = async (req, res) => {
  try {
    const { question, answer } = req.body;
    if (!question || !answer)
      return res
        .status(400)
        .json({ message: "question and answer are required" });

    const faq = await FAQ.create({ question, answer });
    res.status(201).json({ message: "faq added", data: faq });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PATCH /api/faqs/:id [admin] edit question or answer
exports.updateFaq = async (req, res) => {
  try {
    const updates = {};
    if (req.body.question !== undefined) updates.question = req.body.question;
    if (req.body.answer !== undefined) updates.answer = req.body.answer;
    if (Object.keys(updates).length === 0)
      return res.status(400).json({ message: "no fields to update" });

    const faq = await FAQ.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!faq) return res.status(404).json({ message: "faq not found" });

    res.status(200).json({ message: "faq updated", data: faq });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/faqs/:id [admin] soft delete
exports.deleteFaq = async (req, res) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(req.params.id, {
      isDeleted: true,
      deletedAt: new Date(),
    });
    if (!faq) return res.status(404).json({ message: "faq not found" });

    res.status(200).json({ message: "faq deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
