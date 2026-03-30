const asyncHandler = require("../../utils/asyncHandler");
const service = require("./wishlist.service");

const list = asyncHandler(async (req, res) => {
  const wishlist = await service.getWishlist(req.user._id);
  res.json(wishlist);
});

const toggle = asyncHandler(async (req, res) => {
  const wishlist = await service.toggleWishlist(req.user._id, req.body.productId);
  res.json(wishlist);
});

module.exports = { list, toggle };
