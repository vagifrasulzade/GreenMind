const connectDb = require("../config/db");
const Category = require("../models/Category");
const { CATEGORY_DEFINITIONS } = require("../constants/product-categories");

const CATEGORY_MEDIA = {
  "house-plants": { icon: "🪴", image: "/images/categories/house.jpg" },
  "potter-plants": { icon: "🏺", image: "/images/categories/potter.jpg" },
  seeds: { icon: "🌱", image: "/images/categories/seeds.jpg" },
  "small-plants": { icon: "🍃", image: "/images/categories/small-plants.jpg" },
  "big-plants": { icon: "🌿", image: "/images/categories/big-plants.jpg" },
  succulents: { icon: "🌵", image: "/images/categories/succulents.jpg" },
  terrariums: { icon: "🫙", image: "/images/categories/terrariums.jpg" },
  gardening: { icon: "🧤", image: "/images/categories/gardening.jpg" },
  accessories: { icon: "🧴", image: "/images/categories/accessories.jpg" },
};

const CATEGORY_ROWS = CATEGORY_DEFINITIONS.map((item) => ({
  name: item.name,
  slug: item.slug,
  icon: CATEGORY_MEDIA[item.slug]?.icon || "",
  image: CATEGORY_MEDIA[item.slug]?.image || "",
}));

const categoriesSeed = async (CategoryModel = Category) => {
  await CategoryModel.deleteMany({});
  return CategoryModel.insertMany(CATEGORY_ROWS);
};

module.exports = categoriesSeed;

if (require.main === module) {
  (async () => {
    await connectDb();
    const inserted = await categoriesSeed(Category);
    console.log(`Seeded categories: ${inserted.length}`);
    process.exit(0);
  })().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
