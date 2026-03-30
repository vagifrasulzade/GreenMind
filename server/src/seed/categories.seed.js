const categoriesSeed = async (Category) => {
  await Category.deleteMany({});
  return Category.insertMany([
    { name: "House Plants", slug: "house-plants", image: "/images/categories/house.jpg" },
    { name: "Potter Plants", slug: "potter-plants", image: "/images/categories/potter.jpg" },
    { name: "Succulents", slug: "succulents", image: "/images/categories/succulents.jpg" },
    { name: "Accessories", slug: "accessories", image: "/images/categories/accessories.jpg" },
  ]);
};

module.exports = categoriesSeed;
