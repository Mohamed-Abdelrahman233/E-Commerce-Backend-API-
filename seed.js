// ====================================================================
// DEMO ONLY - DELETES ALL DATA - NEVER RUN ON A REAL DB
// ====================================================================
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const User = require("./modules/user.module");
const Category = require("./modules/category.module");
const Product = require("./modules/product.module");
const Order = require("./modules/order.module");
const Testimonial = require("./modules/testimonial.module");
const ContactMessage = require("./modules/contactMessage.module");
const FAQ = require("./modules/FAQ.module");
const SocialLink = require("./modules/SocialLink.module");
const Page = require("./modules/Static page.module");
const Setting = require("./modules/setting.module");

const run = async () => {
  // block the demo seed on production
  if (process.env.NODE_ENV === "production") {
    console.log("demo seed is blocked in production");
    process.exit(1);
  }
  await mongoose.connect(process.env.DATABASE_URI);
  console.log("connected");

  // ---- clean old demo data ----
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Testimonial.deleteMany({}),
    ContactMessage.deleteMany({}),
    FAQ.deleteMany({}),
    SocialLink.deleteMany({}),
    Page.deleteMany({}),
    Setting.deleteMany({}),
  ]);

  // ---- users ----
  const admin = await User.create({
    name: "Store Admin",
    email: "admin@store.com",
    phone: "01000000001",
    password: "admin12345",
    role: "admin",
  });
  const customer = await User.create({
    name: "Store Customer",
    email: "customer@store.com",
    phone: "01000000002",
    password: "customer123",
    addresses: [
      { street: "10 Tahrir St", city: "Cairo", governorate: "Cairo", isDefault: true },
      { street: "5 Nile St", city: "Giza", governorate: "Giza" },
    ],
  });
  console.log("users:", admin.email, "/", customer.email);

  // ---- settings ----
  await Setting.create({ currentSeason: "all" });

  // ---- categories ----
  const men = await Category.create({ name: "Men", slug: "men" });
  const women = await Category.create({ name: "Women", slug: "women" });
  const menShirts = await Category.create({ name: "Men Shirts", slug: "men-shirts", parent: men._id });
  const menPants = await Category.create({ name: "Men Pants", slug: "men-pants", parent: men._id });
  const womenDresses = await Category.create({ name: "Women Dresses", slug: "women-dresses", parent: women._id });

  // ---- 10 products ----
  const mk = (name, price, qty, season, opts = {}) => ({
    name,
    slug: name.toLowerCase().split(" ").join("-"),
    img: "/files/demo.png",
    description: `${name} - demo product`,
    price,
    qty,
    category: opts.cat || men._id,
    subcategory: opts.sub || null,
    season,
    isAvailable: opts.available !== false,
    isNewArrival: !!opts.new,
    isBestSeller: !!opts.best,
  });
  await Product.insertMany([
    mk("Winter Jacket", 500, 10, "winter", { sub: menShirts._id, best: true }),
    mk("Wool Sweater", 350, 2, "winter", { sub: menShirts._id, new: true }),
    mk("Basic Tee", 100, 20, "all", { sub: menShirts._id }),
    mk("Summer Shorts", 200, 8, "summer", { sub: menPants._id }),
    mk("Denim Jeans", 450, 3, "all", { sub: menPants._id, best: true }),
    mk("Floral Dress", 600, 15, "summer", { cat: women._id, sub: womenDresses._id, new: true }),
    mk("Elegant Gown", 1200, 1, "all", { cat: women._id, sub: womenDresses._id }),
    mk("Rain Coat", 700, 0, "winter", { sub: menShirts._id }),
    mk("Linen Shirt", 250, 5, "summer", { sub: menShirts._id }),
    mk("Hidden Item", 99, 9, "all", { available: false }),
  ]);
  const products = await Product.find();
  console.log("products:", products.length);

  // ---- cart on customer ----
  customer.cart = [
    { product: products[2]._id, qty: 2, price: products[2].price },
    { product: products[0]._id, qty: 1, price: products[0].price },
  ];
  await customer.save();

  // ---- orders (past dates for reports) ----
  const mkOrder = (items, status, daysAgo) => ({
    user: customer._id,
    items,
    addressId: customer.addresses[0]._id,
    addressText: "10 Tahrir St, Cairo, Cairo",
    phone: customer.phone,
    total: items.reduce((s, i) => s + i.price * i.qty, 0),
    status,
    createdAt: new Date(Date.now() - daysAgo * 86400000),
    updatedAt: new Date(Date.now() - daysAgo * 86400000),
  });
  await Order.insertMany([
    mkOrder([{ product: products[0]._id, name: products[0].name, qty: 1, price: 500 }], "delivered", 10),
    mkOrder([{ product: products[4]._id, name: products[4].name, qty: 2, price: 450 }], "shipped", 2),
    mkOrder([{ product: products[2]._id, name: products[2].name, qty: 1, price: 100 }], "pending", 0),
  ]);

  // ---- testimonials ----
  await Testimonial.insertMany([
    { name: "Store Customer", rank: 5, message: "great store!", status: "accepted", product: products[0]._id },
    { name: "Store Customer", rank: 4, message: "good quality", status: "accepted" },
    { name: "Store Customer", rank: 3, message: "ok experience", status: "pending" },
  ]);

  // ---- contact messages ----
  await ContactMessage.insertMany([
    { name: "Ahmed", email: "ahmed@x.com", message: "where is my order?", isRead: false },
    { name: "Sara", email: "sara@x.com", message: "nice shop", isRead: true },
  ]);

  // ---- faqs ----
  await FAQ.insertMany([
    { question: "How long is shipping?", answer: "3-5 business days" },
    { question: "Can I return items?", answer: "Within 14 days" },
    { question: "Do you ship outside Cairo?", answer: "Yes, all Egypt" },
  ]);

  // ---- social links ----
  await SocialLink.insertMany([
    { platform: "facebook", url: "https://facebook.com/store" },
    { platform: "instagram", url: "https://instagram.com/store" },
    { platform: "tiktok", url: "https://tiktok.com/@store", isActive: false },
  ]);

  // ---- pages ----
  await Page.insertMany([
    { slug: "terms", title: "Terms & Conditions", content: "Terms content here..." },
    { slug: "privacy", title: "Privacy Policy", content: "Privacy content here..." },
    { slug: "copyrights", title: "Copyrights", content: "Copyrights content here..." },
  ]);

  console.log("\n===== SEED DONE =====");
  console.log("admin login:    admin@store.com / admin12345");
  console.log("customer login: customer@store.com / customer123");
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
