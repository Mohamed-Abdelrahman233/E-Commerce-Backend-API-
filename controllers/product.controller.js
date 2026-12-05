const Product = require("../modules/product.module");
const Setting = require("../modules/setting.module");
// needed to resolve category and subcategory slugs in the filters
const Category = require("../modules/category.module");

const hideStock = (product) => {
  const p = product.toObject ? product.toObject() : product;
  p.inStock = p.qty > 0;
  if (p.qty > 3) delete p.qty;
  return p;
};


const getSeasonFilter = async () => {
  const setting = await Setting.findOne();
  const season = setting?.currentSeason || "all";
  if (season === "all") return {};
  return { season: { $in: [season, "all"] } };
};

exports.getProducts = async (req, res) => {
  try {
    const filter = { isAvailable: true, ...(await getSeasonFilter()) };
    // category and subcategory filters take slugs (site links use slugs)
    if (req.query.category) {
      const main = await Category.findOne({ slug: req.query.category });
      if (!main)
        return res
          .status(200)
          .json({ results: 0, total: 0, page: 1, data: [] });
      filter.category = main._id;
    }
    if (req.query.subcategory) {
      const sub = await Category.findOne({ slug: req.query.subcategory });
      if (!sub)
        return res
          .status(200)
          .json({ results: 0, total: 0, page: 1, data: [] });
      filter.subcategory = sub._id;
    }
    if (req.query.search)
      filter.name = { $regex: req.query.search, $options: "i" };

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const products = await Product.find(filter).skip(skip).limit(limit);
    const total = await Product.countDocuments(filter);
    res.status(200).json({
      results: products.length,
      total,
      page,
      data: products.map(hideStock),
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.getNewArrivals = async (req, res) => {
  try {
    const products = await Product.find({
      isNewArrival: true,
      isAvailable: true,
      ...(await getSeasonFilter()),
    });
    res.status(200).json({ data: products.map(hideStock) });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};



exports.getBestSellers = async (req, res) => {
  try {
    const products = await Product.find({
      isBestSeller: true,
      isAvailable: true,
      ...(await getSeasonFilter()),
    });
    res.status(200).json({ data: products.map(hideStock) });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.getAllProductsAdmin = async (req, res) => {
  try {
    const filter = {};
    if (req.query.search)
      filter.name = { $regex: req.query.search, $options: "i" };

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const products = await Product.find(filter).skip(skip).limit(limit);
    const total = await Product.countDocuments(filter);
    res
      .status(200)
      .json({ results: products.length, total, page, data: products });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};



exports.addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      qty,
      category,
      subcategory,
      season,
      isAvailable,
    } = req.body;
    if (!name || !price || !category) {
      return res
        .status(400)
        .json({ message: "name, price and category are required" });
    }
    if (!req.file) {
      return res.status(400).json({ message: "product image is required" });
    }
    // the subcategory must belong to the chosen main category
    if (subcategory) {
      const sub = await Category.findById(subcategory);
      if (!sub || String(sub.parent) !== String(category))
        return res
          .status(400)
          .json({ message: "subcategory must belong to the category" });
    }
    const slug = name.toLowerCase().split(" ").join("-");
    const product = await Product.create({
      name,
      slug,
      description,
      price,
      qty,
      category,
      subcategory,
      season,
      isAvailable,
      img: `/files/${req.file.filename}`,
    });
    res.status(201).json({ message: "product added", data: product });
  } catch (err) {
    // slug is unique -> same name twice hits a duplicate key error
    if (err.code === 11000)
      return res
        .status(409)
        .json({ message: "slug already exists, change the name" });
    res.status(400).json({ message: err.message });
  }
};



exports.updateProduct = async (req, res) => {
  try {
    const allowed = [
      "name",
      "description",
      "price",
      "qty",
      "category",
      "subcategory",
      "season",
      "isAvailable",
    ];
    const updates = {};
    allowed.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });
    if (req.file) updates.img = `/files/${req.file.filename}`;

    // the subcategory must belong to the main category (same rule as addProduct)
    if (req.body.category !== undefined || req.body.subcategory !== undefined) {
      const current = await Product.findById(req.params.id);
      if (!current)
        return res.status(404).json({ message: "product not found" });
      const mainId =
        req.body.category !== undefined ? req.body.category : current.category;
      const subId =
        req.body.subcategory !== undefined
          ? req.body.subcategory
          : current.subcategory;
      if (subId) {
        const sub = await Category.findById(subId);
        if (!sub || String(sub.parent) !== String(mainId))
          return res
            .status(400)
            .json({ message: "subcategory must belong to the category" });
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!product)
      return res.status(404).json({ message: "product not found" });

    res.status(200).json({ message: "product updated", data: product });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};



exports.updateHomeSections = async (req, res) => {
  try {
    const updates = {};
    if (req.body.isNewArrival !== undefined)
      updates.isNewArrival = req.body.isNewArrival;
    if (req.body.isBestSeller !== undefined)
      updates.isBestSeller = req.body.isBestSeller;
    if (Object.keys(updates).length === 0)
      return res.status(400).json({ message: "no fields to update" });

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });
    if (!product)
      return res.status(404).json({ message: "product not found" });

    res.status(200).json({ message: "home sections updated", data: product });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};



exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "product not found" });

    // free the slug so a new product can use it later
    product.isDeleted = true;
    product.deletedAt = new Date();
    product.slug = product.slug + "-deleted-" + Date.now();
    await product.save();

    res.status(200).json({ message: "product deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



exports.getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      isAvailable: true,
    });
    if (!product)
      return res.status(404).json({ message: "product not found" });

    res.status(200).json({ data: hideStock(product) });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};
