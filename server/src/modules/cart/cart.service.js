const Cart = require("../../models/Cart");
const Product = require("../../models/Product");
const ApiError = require("../../utils/ApiError");
const mongoose = require("mongoose");

const VALID_COUPONS = {
  GREEN10: 0.1,
};

const SHIPPING_FEE = 16;
const FREE_SHIPPING_THRESHOLD = 200;

const normalizeIdentityPart = (value) => String(value || "").trim().toLowerCase();

const populateCartProducts = (query) =>
  query.populate({
    path: "items.product",
    populate: { path: "category", select: "name" },
  });

const normalizeCoupon = (coupon) => String(coupon || "").trim().toUpperCase();

const getDiscountRate = (coupon) => VALID_COUPONS[normalizeCoupon(coupon)] || 0;

const getAvailableStock = (product, selectedVariant) =>
  Math.max(0, Number(selectedVariant?.stock ?? product?.stock ?? 0));

const assertStockForRequest = ({ availableStock, requestedQuantity }) => {
  if (availableStock <= 0) {
    throw new ApiError(409, "Product is out of stock");
  }

  if (requestedQuantity > availableStock) {
    throw new ApiError(409, "Requested quantity exceeds available stock");
  }
};

const calculateSummary = (items, coupon) => {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = subtotal > FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  const discount = subtotal * getDiscountRate(coupon);
  const total = subtotal + shipping - discount;

  return { subtotal, shipping, discount, total };
};

const isVariantInStock = (variant) => Math.max(0, Number(variant?.stock || 0)) > 0;

const resolveVariant = (product, variantId, fallbackSize, { preferAvailable = false } = {}) => {
  if (!product || !Array.isArray(product.variants) || product.variants.length === 0) return null;
  if (variantId) {
    const byId = product.variants.find((v) => String(v?._id || "") === String(variantId));
    if (byId) return byId;
  }
  if (fallbackSize) {
    const bySize = product.variants.find((v) => String(v?.size || "") === String(fallbackSize));
    if (bySize) return bySize;
  }
  const preferred = product.variants.find((v) => v?.isDefault) || product.variants[0] || null;
  if (!preferAvailable || !preferred) return preferred;
  if (isVariantInStock(preferred)) return preferred;
  return product.variants.find(isVariantInStock) || preferred;
};

const isSameCartLine = (item, productId, { variantId = "", size = "", sku = "" } = {}) => {
  if (!item || String(item.product || "") !== String(productId || "")) return false;

  const targetVariantId = normalizeIdentityPart(variantId);
  const targetSku = normalizeIdentityPart(sku);
  const targetSize = normalizeIdentityPart(size);
  const currentVariantId = normalizeIdentityPart(item.variantId);
  const currentSku = normalizeIdentityPart(item.sku);
  const currentSize = normalizeIdentityPart(item.size);

  if (targetVariantId) return currentVariantId === targetVariantId;
  if (targetSku) return currentSku === targetSku;
  if (targetSize) return currentSize === targetSize;

  return !currentVariantId && !currentSku && !currentSize;
};

const serializeCartItem = (item) => {
  const product = item?.product;
  if (!product || typeof product !== "object") return null;

  const requestedQty = Number(item.quantity || 1);
  const selectedVariant = resolveVariant(product, item?.variantId, item?.size);
  const availableStock = Math.max(0, Number(selectedVariant?.stock ?? product.stock ?? 0));
  if (availableStock <= 0) return null;
  const quantity = Math.min(requestedQty, availableStock);
  const variantId = item?.variantId ? String(item.variantId) : selectedVariant?._id ? String(selectedVariant._id) : "";
  const size = String(item?.size || selectedVariant?.size || product.size || "");
  const sku = String(item?.sku || selectedVariant?.sku || "");
  const unitPrice = Number(item?.unitPrice || selectedVariant?.price || product.price || 0);

  return {
    id: product._id.toString(),
    productId: product._id.toString(),
    variantId,
    title: product.name,
    slug: product.slug,
    category: product.category?.name || "Indoor plant",
    size,
    sku,
    price: unitPrice,
    stock: availableStock,
    quantity,
    image: product.images?.[0] || "",
  };
};

const serializeCart = (cart, userId) => {
  const items = (cart?.items || []).map(serializeCartItem).filter(Boolean);
  const coupon = normalizeCoupon(cart?.coupon || "");
  const summary = calculateSummary(items, coupon);

  return {
    userId: String(userId || cart?.user || ""),
    items: items.map((item) => ({ ...item, lineTotal: item.price * item.quantity })),
    coupon,
    summary,
  };
};

const getCart = async (userId) => {
  const cart = await populateCartProducts(Cart.findOne({ user: userId }));
  return serializeCart(cart, userId);
};

const upsertItem = async (userId, { productId, variantId = "", size = "", sku = "", quantity = 1, mode = "increment" }) => {
  if (!productId) {
    throw new ApiError(400, "Product ID is required");
  }

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, "Invalid product ID");
  }

  const product = await Product.findById(productId).select("stock name size price variants").lean();
  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  const hasExplicitIdentity = Boolean(
    normalizeIdentityPart(variantId) || normalizeIdentityPart(size) || normalizeIdentityPart(sku)
  );
  const selectedVariant = resolveVariant(product, variantId, size, { preferAvailable: !hasExplicitIdentity });
  const effectiveVariantId = variantId || (selectedVariant?._id ? String(selectedVariant._id) : "");
  const effectiveSize = size || selectedVariant?.size || product.size || "";
  const effectiveSku = sku || selectedVariant?.sku || "";
  const effectivePrice = Number(selectedVariant?.price || product.price || 0);

  const normalizedQty = Math.max(1, Number(quantity) || 1);
  const availableStock = getAvailableStock(product, selectedVariant);

  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });

  const idx = cart.items.findIndex((item) => isSameCartLine(item, productId, {
    variantId: effectiveVariantId,
    size: effectiveSize,
    sku: effectiveSku,
  }));

  if (idx > -1) {
    const currentQty = Math.max(1, Number(cart.items[idx].quantity || 1));
    const requestedQty = mode === "set" ? normalizedQty : currentQty + normalizedQty;
    assertStockForRequest({ availableStock, requestedQuantity: requestedQty });
    cart.items[idx].quantity = requestedQty;
    cart.items[idx].variantId = effectiveVariantId;
    cart.items[idx].size = effectiveSize;
    cart.items[idx].sku = effectiveSku;
    cart.items[idx].unitPrice = effectivePrice;
  } else {
    assertStockForRequest({ availableStock, requestedQuantity: normalizedQty });
    cart.items.push({
      product: productId,
      variantId: effectiveVariantId,
      size: effectiveSize,
      sku: effectiveSku,
      unitPrice: effectivePrice,
      quantity: normalizedQty,
    });
  }
  await cart.save();

  const populated = await populateCartProducts(Cart.findById(cart._id));
  return serializeCart(populated, userId);
};

const removeItem = async (userId, productId, { variantId = "", size = "", sku = "" } = {}) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return serializeCart(null, userId);

  const hasIdentity = Boolean(normalizeIdentityPart(variantId) || normalizeIdentityPart(size) || normalizeIdentityPart(sku));

  if (hasIdentity) {
    const idx = cart.items.findIndex((item) => isSameCartLine(item, productId, { variantId, size, sku }));
    if (idx > -1) {
      cart.items.splice(idx, 1);
    }
  } else {
    cart.items = cart.items.filter((item) => String(item.product || "") !== String(productId || ""));
  }

  await cart.save();

  const populated = await populateCartProducts(Cart.findById(cart._id));
  return serializeCart(populated, userId);
};

const updateCoupon = async (userId, coupon) => {
  const normalizedCoupon = normalizeCoupon(coupon);
  if (normalizedCoupon && !VALID_COUPONS[normalizedCoupon]) {
    throw new ApiError(400, "Invalid coupon code");
  }

  const cart = await Cart.findOneAndUpdate(
    { user: userId },
    { coupon: normalizedCoupon },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  const populated = await populateCartProducts(Cart.findById(cart._id));
  return serializeCart(populated, userId);
};

const mergeGuestCart = async (userId, { items = [], mergeToken = "" } = {}) => {
  const safeToken = String(mergeToken || "").trim();
  if (!safeToken) {
    throw new ApiError(400, "Merge token is required");
  }

  const normalizedItems = Array.isArray(items)
    ? items
        .map((item) => ({
          productId: String(item?.productId || "").trim(),
          variantId: String(item?.variantId || "").trim(),
          size: String(item?.size || "").trim(),
          sku: String(item?.sku || "").trim(),
          quantity: Math.max(1, Number(item?.quantity || 1)),
        }))
        .filter((item) => item.productId)
    : [];

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [], mergeTokens: [] });
  }

  const appliedTokens = Array.isArray(cart.mergeTokens) ? cart.mergeTokens : [];
  if (appliedTokens.includes(safeToken)) {
    const populatedExisting = await populateCartProducts(Cart.findById(cart._id));
    return serializeCart(populatedExisting, userId);
  }

  for (const guestItem of normalizedItems) {
    if (!mongoose.Types.ObjectId.isValid(guestItem.productId)) continue;

    const product = await Product.findById(guestItem.productId).select("stock name size price variants").lean();
    if (!product) continue;

    const hasExplicitIdentity = Boolean(
      normalizeIdentityPart(guestItem.variantId) || normalizeIdentityPart(guestItem.size) || normalizeIdentityPart(guestItem.sku)
    );
    const selectedVariant = resolveVariant(product, guestItem.variantId, guestItem.size, {
      preferAvailable: !hasExplicitIdentity,
    });
    const effectiveVariantId = guestItem.variantId || (selectedVariant?._id ? String(selectedVariant._id) : "");
    const effectiveSize = guestItem.size || selectedVariant?.size || product.size || "";
    const effectiveSku = guestItem.sku || selectedVariant?.sku || "";
    const effectivePrice = Number(selectedVariant?.price || product.price || 0);

    const availableStock = Math.max(0, Number(selectedVariant?.stock ?? product.stock ?? 0));
    if (availableStock <= 0) continue;

    const addQty = Math.min(guestItem.quantity, availableStock);

    const idx = cart.items.findIndex((item) =>
      isSameCartLine(item, guestItem.productId, {
        variantId: effectiveVariantId,
        size: effectiveSize,
        sku: effectiveSku,
      })
    );

    if (idx > -1) {
      const currentQty = Math.max(1, Number(cart.items[idx].quantity || 1));
      cart.items[idx].quantity = Math.min(currentQty + addQty, availableStock);
      cart.items[idx].variantId = effectiveVariantId;
      cart.items[idx].size = effectiveSize;
      cart.items[idx].sku = effectiveSku;
      cart.items[idx].unitPrice = effectivePrice;
    } else {
      cart.items.push({
        product: guestItem.productId,
        variantId: effectiveVariantId,
        size: effectiveSize,
        sku: effectiveSku,
        unitPrice: effectivePrice,
        quantity: addQty,
      });
    }
  }

  cart.mergeTokens = [...appliedTokens, safeToken].slice(-20);
  await cart.save();

  const populated = await populateCartProducts(Cart.findById(cart._id));
  return serializeCart(populated, userId);
};

module.exports = { getCart, upsertItem, removeItem, updateCoupon, mergeGuestCart };
