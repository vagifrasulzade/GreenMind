const connectDb = require("../config/db");
const Category = require("../models/Category");

const CATEGORY_ROWS = [
  { name: "House Plants", slug: "house-plants", icon: "🪴", image: "/images/categories/house.jpg" },
  { name: "Potter Plants", slug: "potter-plants", icon: "🏺", image: "/images/categories/potter.jpg" },
  { name: "Seeds", slug: "seeds", icon: "🌱", image: "/images/categories/seeds.jpg" },
  { name: "Small Plants", slug: "small-plants", icon: "🍃", image: "/images/categories/small-plants.jpg" },
  { name: "Big Plants", slug: "big-plants", icon: "🌿", image: "/images/categories/big-plants.jpg" },
  { name: "Succulents", slug: "succulents", icon: "🌵", image: "/images/categories/succulents.jpg" },
  { name: "Terrariums", slug: "terrariums", icon: "🫙", image: "/images/categories/terrariums.jpg" },
  { name: "Gardening", slug: "gardening", icon: "🧤", image: "/images/categories/gardening.jpg" },
  { name: "Accessories", slug: "accessories", icon: "🧴", image: "/images/categories/accessories.jpg" },
];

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
