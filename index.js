const dot_env = require("dotenv");
dot_env.config();
const express = require("express");
const path = require("path");
const app = express();
const port = process.env.PORT || 3000;
const connectDB = require("./config/database.config");
// runs seedAdmin once the db is connected (first admin, pages, settings)
connectDB()
  .then(require("./seedAdmin"))
  .catch((err) => {
    console.log("seed error:", err.message);
    process.exit(1);
  });

// needed for express-rate-limit behind a proxy
app.set("trust proxy", 1);
app.use(require("./middlewares/cors.middleware"));
app.use(express.json());
app.use("/files", express.static(path.join(__dirname, "uploads")));

app.use("/api/users", require("./routes/user.route"));
app.use("/api/users/me/addresses", require("./routes/address.route"));
app.use("/api/categories", require("./routes/category.route"));
app.use("/api/products", require("./routes/product.route"));
app.use("/api/cart", require("./routes/cart.route"));
app.use("/api/orders", require("./routes/order.route"));
app.use("/api/admin", require("./routes/admin.route"));
app.use("/api/testimonials", require("./routes/testimonial.route"));
app.use("/api/contact", require("./routes/contact.route"));
app.use("/api/faqs", require("./routes/faq.route"));
app.use("/api/pages", require("./routes/page.route"));
app.use("/api/social-links", require("./routes/socialLink.route"));
app.use("/api/auth", require("./routes/Auth.route"));

// any route that does not exist -> 404
app.use((req, res) => res.status(404).json({ message: "route not found" }));

// one error handler for the whole app
app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === "MulterError" || err.message === "only images allowed")
    return res.status(400).json({ message: err.message });
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ message: "invalid JSON" });
  if (err.message && err.message.startsWith("cors policy"))
    return res.status(403).json({ message: err.message });
  res.status(500).json({ message: "Internal server error" });
});
app.listen(port, (_) => console.log(`server started at port:${port}`));
