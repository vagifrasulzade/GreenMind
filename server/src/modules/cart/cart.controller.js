const asyncHandler = require("../../utils/asyncHandler");
const service = require("./cart.service");

const get = asyncHandler(async (req, res) => {
  const cart = await service.getCart(req.user._id);
  res.json(cart);
});

const addOrUpdateItem = asyncHandler(async (req, res) => {
  const cart = await service.upsertItem(req.user._id, { ...req.body, mode: "increment" });
  res.json(cart);
});

const updateItemQuantity = asyncHandler(async (req, res) => {
  const cart = await service.upsertItem(req.user._id, {
    productId: req.params.productId,
    variantId: req.query.variantId,
    size: req.query.size,
    sku: req.query.sku,
    quantity: req.body.quantity,
    mode: "set",
  });
  res.json(cart);
});

const removeItem = asyncHandler(async (req, res) => {
  const cart = await service.removeItem(req.user._id, req.params.productId, {
    variantId: req.query.variantId,
    size: req.query.size,
    sku: req.query.sku,
  });
  res.json(cart);
});

const setCoupon = asyncHandler(async (req, res) => {
  const cart = await service.updateCoupon(req.user._id, req.body.coupon || "");
  res.json(cart);
});

const mergeGuest = asyncHandler(async (req, res) => {
  const cart = await service.mergeGuestCart(req.user._id, {
    items: req.body?.items,
    mergeToken: req.body?.mergeToken,
  });
  res.json(cart);
});

module.exports = { get, addOrUpdateItem, updateItemQuantity, removeItem, setCoupon, mergeGuest };
