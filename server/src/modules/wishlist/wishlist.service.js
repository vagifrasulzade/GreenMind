const Wishlist = require("../../models/Wishlist");

const getWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({ user: userId }).populate("products");
  return wishlist || { products: [] };
};

const toggleWishlist = async (userId, productId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  const exists = wishlist.products.some((p) => p.toString() === productId);
  wishlist.products = exists
    ? wishlist.products.filter((p) => p.toString() !== productId)
    : [...wishlist.products, productId];
  await wishlist.save();
  return wishlist;
};

module.exports = { getWishlist, toggleWishlist };
