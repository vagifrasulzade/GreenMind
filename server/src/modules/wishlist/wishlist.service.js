const Wishlist = require("../../models/Wishlist");
const Product = require("../../models/Product");
const mongoose = require("mongoose");
const ApiError = require("../../utils/ApiError");

const getWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({ user: userId }).populate("products");
  if (!wishlist) return { products: [] };

  const validProducts = Array.isArray(wishlist.products)
    ? wishlist.products.filter((product) => product && product._id)
    : [];

  if (validProducts.length !== wishlist.products.length) {
    wishlist.products = validProducts.map((product) => product._id);
    await wishlist.save();
    await wishlist.populate("products");
  }

  return wishlist;
};

const toggleWishlist = async (userId, productId) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, "Invalid product ID");
  }

  const existsProduct = await Product.exists({ _id: productId });
  if (!existsProduct) {
    throw new ApiError(404, "Product not found");
  }

  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  const exists = wishlist.products.some((p) => p.toString() === productId);
  wishlist.products = exists
    ? wishlist.products.filter((p) => p.toString() !== productId)
    : [...wishlist.products, productId];
  await wishlist.save();
  await wishlist.populate("products");
  return wishlist;
};

module.exports = { getWishlist, toggleWishlist };
