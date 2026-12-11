const FAQ = require("../modules/FAQ.module");

exports.getFaqs = async (req, res) => {
  try {
    const faqs = await FAQ.find();
    res.status(200).json({ data: faqs });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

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

exports.updateFaq = async (req, res) => {
  try {
    const { question, answer } = req.body;
    if (question === undefined && answer === undefined)
      return res.status(400).json({ message: "no fields to update" });

    const faq = await FAQ.findByIdAndUpdate(
      req.params.id,
      { question, answer },
      { new: true, runValidators: true },
    );
    if (!faq) return res.status(404).json({ message: "faq not found" });

    res.status(200).json({ message: "faq updated", data: faq });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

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
