const User = require("./modules/user.module");
const Page = require("./modules/Static page.module");
const Setting = require("./modules/setting.module");

module.exports = async () => {
  if (!(await User.exists({ role: "admin" }))) {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PHONE || !ADMIN_PASSWORD) {
      console.log(
        "missing ADMIN_NAME / ADMIN_EMAIL / ADMIN_PHONE / ADMIN_PASSWORD in .env",
      );
      process.exit(1);
    }
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      phone: ADMIN_PHONE,
      password: ADMIN_PASSWORD,
      role: "admin",
    });
  }


  const pages = [
    { slug: "terms", title: "Terms & Conditions" },
    { slug: "privacy", title: "Privacy Policy" },
    { slug: "copyrights", title: "Copyrights" },
  ];
  for (const page of pages) {
    if (!(await Page.exists({ slug: page.slug }))) {
      await Page.create({ slug: page.slug, title: page.title, content: "" });
    }
  }

  if (!(await Setting.exists({}))) {
    await Setting.create({});
  }
};
