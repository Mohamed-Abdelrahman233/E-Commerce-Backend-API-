const Category = require("../modules/category.module");
const Product = require("../modules/product.module");



exports.addCategory = async (req, res) => {
  try {
    const { name, parent } = req.body;
    if (!name)
      return res.status(400).json({ message: "name is required" });
    let slug = name.toLowerCase().split(" ").join("-");
    // a subcategory gets "parentslug-" in front of its slug
    if (parent) {
      const parentCategory = await Category.findById(parent);
      if (!parentCategory || parentCategory.parent)
        return res.status(400).json({
          message: "parent must be an existing main category",
        });
      slug = parentCategory.slug + "-" + slug;
    }
    const image = req.file ? `/files/${req.file.filename}` : undefined;
    const category = await Category.create({ name, slug, image, parent });
    res.status(201).json({ message: "Category added", data: category });
  } catch (err) {
    // slug is unique -> same name twice hits a duplicate key error
    if (err.code === 11000)
      return res
        .status(409)
        .json({ message: "slug already exists, change the name" });
    res.status(400).json({ message: err.message });
  }
};



exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isAvailable: true });
    const mains = categories.filter((c) => !c.parent);
    const data = mains.map((m) => ({
      ...m.toObject(),
      subcategories: categories.filter(
        (s) => s.parent && s.parent.toString() === m._id.toString(),
      ),
    }));
    res.status(200).json({ data });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



exports.getAllCategoriesAdmin = async (req, res) => {
  try {
    const categories = await Category.find();
    res.status(200).json({ data: categories });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.getCategoryBySlug = async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category)
      return res.status(404).json({ message: "Category not found" });

    res.status(200).json({ data: category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



exports.updateCategory = async (req, res) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.isAvailable !== undefined)
      updates.isAvailable = req.body.isAvailable;
    if (req.file) updates.image = `/files/${req.file.filename}`;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    );
    if (!category)
      return res.status(404).json({ message: "Category not found" });

    res.status(200).json({ data: category });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};



exports.deleteCategory = async (req, res) => {
  try {
    const hasSub = await Category.findOne({ parent: req.params.id });
    if (hasSub)
      return res
        .status(400)
        .json({ message: "Category has subcategories, delete them first" });

    // check both: products using it as category or as subcategory
    const hasProducts = await Product.findOne({
      $or: [{ category: req.params.id }, { subcategory: req.params.id }],
    });
    if (hasProducts)
      return res
        .status(400)
        .json({ message: "Category has products, move or delete them first" });

    const category = await Category.findById(req.params.id);
    if (!category)
      return res.status(404).json({ message: "Category not found" });

    // free the slug so a new category can use it later
    category.isDeleted = true;
    category.deletedAt = new Date();
    category.slug = category.slug + "-deleted-" + Date.now();
    await category.save();

    res.status(200).json({ message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
