const Testimonial = require("../modules/testimonial.module");
const Product = require("../modules/product.module");

exports.addTestimonial = async (req, res) => {
  try {
    const { rank, message, product } = req.body;
    if (!rank || !message)
      return res.status(400).json({ message: "rank and message are required" });

    if (product) {
      const p = await Product.findById(product);
      if (!p) return res.status(404).json({ message: "product not found" });
    }

    const testimonial = await Testimonial.create({
      name: req.user.name,
      rank,
      message,
      product: product || null,
    });
    res.status(201).json({ message: "testimonial added", data: testimonial });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getTestimonials = async (req, res) => {
  try {
    const filter = { status: "accepted" };
    if (req.query.product) {
      const product = await Product.findOne({ slug: req.query.product });
      if (!product)
        return res.status(404).json({ message: "product not found" });
      filter.product = product._id;
    }
    const testimonials = await Testimonial.find(filter);
    res.status(200).json({ data: testimonials });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getAllTestimonialsAdmin = async (req, res) => {
  try {
    const testimonials = await Testimonial.find().sort("-createdAt");

    const pending = testimonials.filter((t) => t.status === "pending");
    const rest = testimonials.filter((t) => t.status !== "pending");
    res.status(200).json({ data: [...pending, ...rest] });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.updateTestimonialStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["accepted", "rejected"].includes(status))
      return res
        .status(400)
        .json({ message: "status must be accepted or rejected" });

    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!testimonial)
      return res.status(404).json({ message: "testimonial not found" });

    res.status(200).json({ message: "status updated", data: testimonial });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, {
      isDeleted: true,
      deletedAt: new Date(),
    });
    if (!testimonial)
      return res.status(404).json({ message: "testimonial not found" });

    res.status(200).json({ message: "testimonial deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
