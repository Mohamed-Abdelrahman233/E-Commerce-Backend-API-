// gen_collection.js - builds the postman collection json with real db ids
const mongoose = require("mongoose");
const fs = require("fs");
require("dotenv").config();

const run = async () => {
  await mongoose.connect(process.env.DATABASE_URI);
  const col = (n) => mongoose.connection.collection(n);

  const [p, c, u, o, t, m, f, l, s] = await Promise.all([
    col("products").findOne({}),
    col("categories").findOne({ parent: { $ne: null } }),
    col("users").findOne({ role: "customer" }),
    col("orders")
      .findOne({ status: "pending" })
      .then((o) => o || col("orders").findOne({})),
    col("testimonials")
      .findOne({ status: "pending" })
      .then((t) => t || col("testimonials").findOne({})),
    col("contactmessages").findOne({}),
    col("faqs").findOne({}),
    col("sociallinks").findOne({}),
    col("settings").findOne({}),
  ]);
  await mongoose.disconnect();

  const V = {
    productId: p._id.toString(),
    productSlug: p.slug,
    categoryId: c._id.toString(),
    categorySlug: c.slug,
    addressId: u.addresses[0]._id.toString(),
    orderId: o._id.toString(),
    testimonialId: t._id.toString(),
    messageId: m._id.toString(),
    faqId: f._id.toString(),
    linkId: l._id.toString(),
  };

  const url = (path) => ({
    raw: `{{baseUrl}}${path}`,
    host: ["{{baseUrl}}"],
    path: path.split("/").filter(Boolean),
  });

  const bearer = (v) => ({
    type: "bearer",
    bearer: [{ key: "token", value: `{{${v}}}`, type: "string" }],
  });

  const req = (name, method, path, opts = {}) => ({
    name,
    request: {
      method,
      header: [],
      ...(opts.auth ? { auth: bearer(opts.auth) } : {}),
      ...(opts.body
        ? { body: { mode: "raw", raw: JSON.stringify(opts.body, null, 2), options: { raw: { language: "json" } } } }
        : {}),
      ...(opts.form
        ? { body: { mode: "formdata", formdata: opts.form } }
        : {}),
      url: url(path),
      ...(opts.test
        ? {
            event: [
              {
                listen: "test",
                script: { type: "text/javascript", exec: opts.test },
              },
            ],
          }
        : {}),
    },
  });

  const imgForm = (fields) => [
    ...Object.entries(fields).map(([key, value]) => ({ key, value, type: "text" })),
    { key: "img", type: "file", src: [] },
  ];

  const saveToken = (varName) => [
    `var data = pm.response.json();`,
    `pm.collectionVariables.set("${varName}", data.data);`,
  ];

  const collection = {
    info: {
      name: "E-Commerce API Postman Collection",
      schema:
        "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
      description:
        "All endpoints. Run 'Login Admin' and 'Login Customer' first to fill tokens.",
    },
    variable: [
      { key: "baseUrl", value: "http://localhost:3000/api" },
      { key: "adminToken", value: "" },
      { key: "customerToken", value: "" },
    ],
    item: [
      {
        name: "Auth",
        item: [
          req("Signup", "POST", "/auth/signup", {
            body: {
              name: "New User",
              email: "newuser@store.com",
              phone: "01012345678",
              password: "password123",
            },
          }),
          req("Login Admin", "POST", "/auth/login", {
            body: { email: "admin@store.com", password: "admin12345" },
            test: saveToken("adminToken"),
          }),
          req("Login Customer", "POST", "/auth/login", {
            body: { email: "customer@store.com", password: "customer123" },
            test: saveToken("customerToken"),
          }),
        ],
      },
      {
        name: "Users",
        item: [
          req("Create Admin", "POST", "/users/admin", {
            auth: "adminToken",
            body: {
              name: "Second Admin",
              email: "admin2@store.com",
              phone: "01000000003",
              password: "admin12345",
            },
          }),
          req("Get My Profile", "GET", "/users/me", { auth: "customerToken" }),
          req("Update My Profile", "PATCH", "/users/me", {
            auth: "customerToken",
            body: { name: "Updated Name", phone: "01099998888" },
          }),
          req("Change Password", "PATCH", "/users/me/password", {
            auth: "customerToken",
            body: {
              currentPassword: "customer123",
              newPassword: "customer1234",
            },
          }),
          req("Delete My Account", "DELETE", "/users/me", {
            auth: "customerToken",
          }),
          req("List Users (paginated)", "GET", "/users?page=1&limit=10", {
            auth: "adminToken",
          }),
        ],
      },
      {
        name: "Addresses",
        item: [
          req("Add Address", "POST", "/users/me/addresses", {
            auth: "customerToken",
            body: {
              street: "25 Abbas St",
              city: "Alexandria",
              governorate: "Alexandria",
            },
          }),
          req("Update Address", "PATCH", `/users/me/addresses/${V.addressId}`, {
            auth: "customerToken",
            body: { street: "15 Updated St" },
          }),
          req(
            "Set Default Address",
            "PATCH",
            `/users/me/addresses/${V.addressId}/default`,
            { auth: "customerToken" },
          ),
          req("Delete Address", "DELETE", `/users/me/addresses/${V.addressId}`, {
            auth: "customerToken",
          }),
        ],
      },
      {
        name: "Categories",
        item: [
          req("List Categories (nested)", "GET", "/categories"),
          req("Admin All Categories", "GET", "/categories/admin/all", {
            auth: "adminToken",
          }),
          req("Get Category By Slug", "GET", `/categories/${V.categorySlug}`),
          req("Add Category", "POST", "/categories", {
            auth: "adminToken",
            form: imgForm({ name: "Kids" }),
          }),
          req("Update Category", "PATCH", `/categories/${V.categoryId}`, {
            auth: "adminToken",
            form: imgForm({ name: "Men Updated", isAvailable: "true" }),
          }),
          req("Delete Category", "DELETE", `/categories/${V.categoryId}`, {
            auth: "adminToken",
          }),
        ],
      },
      {
        name: "Products",
        item: [
          req("List Products", "GET", "/products?page=1&limit=10"),
          req("Search Products", "GET", "/products?search=jacket"),
          req("Filter By Category", "GET", `/products?category=men`),
          req("New Arrivals", "GET", "/products/new-arrivals"),
          req("Best Sellers", "GET", "/products/best-sellers"),
          req("Admin All Products", "GET", "/products/admin/all?page=1&limit=20", {
            auth: "adminToken",
          }),
          req("Add Product", "POST", "/products", {
            auth: "adminToken",
            form: imgForm({
              name: "New Hoodie",
              description: "warm hoodie",
              price: "300",
              qty: "10",
              category: V.categoryId,
              subcategory: V.categoryId,
              season: "winter",
            }),
          }),
          req("Update Product", "PATCH", `/products/${V.productId}`, {
            auth: "adminToken",
            form: imgForm({ price: "450", qty: "15" }),
          }),
          req(
            "Home Sections",
            "PATCH",
            `/products/${V.productId}/home-sections`,
            {
              auth: "adminToken",
              body: { isNewArrival: true, isBestSeller: true },
            },
          ),
          req("Delete Product", "DELETE", `/products/${V.productId}`, {
            auth: "adminToken",
          }),
          req("Get Product By Slug", "GET", `/products/${V.productSlug}`),
        ],
      },
      {
        name: "Cart",
        item: [
          req("Get Cart", "GET", "/cart", { auth: "customerToken" }),
          req("Add To Cart", "POST", "/cart", {
            auth: "customerToken",
            body: { productId: V.productId, qty: 2 },
          }),
          req("Update Item Qty", "PATCH", `/cart/${V.productId}`, {
            auth: "customerToken",
            body: { qty: 5 },
          }),
          req("Remove Item", "DELETE", `/cart/${V.productId}`, {
            auth: "customerToken",
          }),
          req("Merge Guest Cart", "POST", "/cart/merge", {
            auth: "customerToken",
            body: { items: [{ productId: V.productId, quantity: 3 }] },
          }),
        ],
      },
      {
        name: "Orders",
        item: [
          req("Checkout", "POST", "/orders", {
            auth: "customerToken",
            body: { addressId: V.addressId },
          }),
          req("My Orders", "GET", "/orders/my", { auth: "customerToken" }),
          req("Get Order", "GET", `/orders/${V.orderId}`, {
            auth: "customerToken",
          }),
          req("Cancel Order", "PATCH", `/orders/${V.orderId}/cancel`, {
            auth: "customerToken",
          }),
          req("Admin All Orders", "GET", "/orders?status=pending&page=1&limit=10", {
            auth: "adminToken",
          }),
          req("Update Order Status", "PATCH", `/orders/${V.orderId}/status`, {
            auth: "adminToken",
            body: { status: "preparing" },
          }),
        ],
      },
      {
        name: "Admin",
        item: [
          req("Sales Report", "GET", "/admin/reports/sales?from=2026-01-01&to=2026-12-31", {
            auth: "adminToken",
          }),
          req("Compare Report", "GET", "/admin/reports/compare?from=2026-12-01&to=2026-12-04", {
            auth: "adminToken",
          }),
          req("Dashboard", "GET", "/admin/dashboard", { auth: "adminToken" }),
          req("Get Settings", "GET", "/admin/settings", { auth: "adminToken" }),
          req("Set Season", "PATCH", "/admin/settings/season", {
            auth: "adminToken",
            body: { season: "winter" },
          }),
        ],
      },
      {
        name: "Testimonials",
        item: [
          req("Submit Review", "POST", "/testimonials", {
            auth: "customerToken",
            body: { rank: 5, message: "loved it!", product: V.productId },
          }),
          req("List Accepted", "GET", "/testimonials"),
          req("List By Product", "GET", `/testimonials?product=${V.productSlug}`),
          req("Admin All", "GET", "/testimonials/admin/all", {
            auth: "adminToken",
          }),
          req("Accept Or Reject", "PATCH", `/testimonials/${V.testimonialId}/status`, {
            auth: "adminToken",
            body: { status: "accepted" },
          }),
          req("Delete Review", "DELETE", `/testimonials/${V.testimonialId}`, {
            auth: "adminToken",
          }),
        ],
      },
      {
        name: "Contact",
        item: [
          req("Send Message", "POST", "/contact", {
            body: {
              name: "Visitor",
              email: "visitor@x.com",
              message: "I have a question",
            },
          }),
          req("List Messages", "GET", "/contact?isRead=false", {
            auth: "adminToken",
          }),
          req("Mark As Read", "PATCH", `/contact/${V.messageId}/read`, {
            auth: "adminToken",
          }),
          req("Set Status", "PATCH", `/contact/${V.messageId}/status`, {
            auth: "adminToken",
            body: { status: "rejected" },
          }),
          req("Delete Message", "DELETE", `/contact/${V.messageId}`, {
            auth: "adminToken",
          }),
        ],
      },
      {
        name: "FAQs",
        item: [
          req("List FAQs", "GET", "/faqs"),
          req("Add FAQ", "POST", "/faqs", {
            auth: "adminToken",
            body: { question: "Do you offer COD?", answer: "Yes we do" },
          }),
          req("Update FAQ", "PATCH", `/faqs/${V.faqId}`, {
            auth: "adminToken",
            body: { answer: "Updated answer" },
          }),
          req("Delete FAQ", "DELETE", `/faqs/${V.faqId}`, {
            auth: "adminToken",
          }),
        ],
      },
      {
        name: "Pages",
        item: [
          req("List Pages (admin)", "GET", "/pages", { auth: "adminToken" }),
          req("Read Page", "GET", "/pages/privacy"),
          req("Update Page", "PATCH", "/pages/privacy", {
            auth: "adminToken",
            body: { title: "Privacy Policy", content: "Updated content" },
          }),
        ],
      },
      {
        name: "Social Links",
        item: [
          req("List Links", "GET", "/social-links"),
          req("Add Link", "POST", "/social-links", {
            auth: "adminToken",
            body: { platform: "x", url: "https://x.com/store" },
          }),
          req("Update Link", "PATCH", `/social-links/${V.linkId}`, {
            auth: "adminToken",
            body: { isActive: false },
          }),
          req("Delete Link", "DELETE", `/social-links/${V.linkId}`, {
            auth: "adminToken",
          }),
        ],
      },
    ],
  };

  fs.writeFileSync(
    "Ecommerce-API.postman_collection.json",
    JSON.stringify(collection, null, 2),
  );
  console.log("collection written");
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
