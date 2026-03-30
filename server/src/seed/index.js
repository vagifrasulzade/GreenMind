const connectDb = require("../config/db");
const User = require("../models/User");
const Category = require("../models/Category");
const Product = require("../models/Product");
const usersSeed = require("./users.seed");
const categoriesSeed = require("./categories.seed");
const productsSeed = require("./products.seed");

const run = async () => {
  await connectDb();
  const users = await usersSeed(User);
  const categories = await categoriesSeed(Category);
  await productsSeed(Product, categories);
  const admin = users.find((x) => x.role === "admin");

  console.log("Seed completed. Admin:", admin.email);
  process.exit(0);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
