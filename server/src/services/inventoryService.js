const mongoose = require("mongoose");

const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const { createLowStockAdminNotification } = require("../modules/notifications/admin-notification.helper");

const normalizeThreshold = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 15;
  return Math.floor(num);
};

const variantStatus = (stock, threshold) => {
  const safeStock = Math.max(0, Number(stock || 0));
  const safeThreshold = Math.max(0, Number(threshold || 0));

  if (safeStock === 0) return "out_of_stock";
  if (safeStock <= safeThreshold) return "low_stock";
  return "in_stock";
};

const computeVariantStats = (variants = [], threshold = 15) => {
  const activeVariants = Array.isArray(variants)
    ? variants.filter((variant) => variant?.isActive !== false)
    : [];

  const formattedVariants = activeVariants.map((variant) => {
    const stock = Math.max(0, Number(variant?.stock || 0));
    const status = variantStatus(stock, threshold);

    return {
      _id: String(variant?._id || ""),
      size: String(variant?.size || ""),
      sku: String(variant?.sku || ""),
      stock,
      price: Number(variant?.price || 0),
      discountPrice: Number(variant?.discountPrice || 0),
      isDefault: Boolean(variant?.isDefault),
      isActive: variant?.isActive !== false,
      status,
    };
  });

  const totalStock = formattedVariants.reduce((sum, variant) => sum + variant.stock, 0);
  const outOfStockVariants = formattedVariants.filter((variant) => variant.status === "out_of_stock").length;
  const lowStockVariants = formattedVariants.filter((variant) => variant.status === "low_stock").length;

  return {
    formattedVariants,
    totalStock,
    outOfStockVariants,
    lowStockVariants,
    activeVariantCount: formattedVariants.length,
  };
};

const productStatus = ({ totalStock, lowStockThreshold, activeVariantCount }) => {
  if (totalStock === 0) return "out_of_stock";

  const safeThreshold = Math.max(0, Number(lowStockThreshold || 0));
  const safeVariantCount = Math.max(1, Number(activeVariantCount || 1));
  const lowStockLimit = safeThreshold * safeVariantCount;

  if (totalStock <= lowStockLimit) return "low_stock";
  return "in_stock";
};

const baseProjection = "name slug sku price stock lowStockThreshold category images isActive variants createdAt updatedAt";

const mapInventoryItem = (product) => {
  const data = product.toObject ? product.toObject() : product;
  const lowStockThreshold = normalizeThreshold(data.lowStockThreshold);

  const variantStats = computeVariantStats(data.variants || [], lowStockThreshold);
  const stock = variantStats.totalStock;
  const status = productStatus({
    totalStock: stock,
    lowStockThreshold,
    activeVariantCount: variantStats.activeVariantCount,
  });

  return {
    _id: String(data._id),
    name: data.name,
    slug: data.slug,
    sku: String(data.sku || data.variants?.find((variant) => variant?.isDefault)?.sku || ""),
    price: Number(data.price || 0),
    stock,
    lowStockThreshold,
    category: data.category
      ? {
          _id: String(data.category._id || data.category),
          name: data.category.name || "General",
        }
      : null,
    images: Array.isArray(data.images) ? data.images : [],
    isActive: Boolean(data.isActive),
    status,
    variants: variantStats.formattedVariants,
    variantSummary: {
      totalVariants: variantStats.activeVariantCount,
      lowStockVariants: variantStats.lowStockVariants,
      outOfStockVariants: variantStats.outOfStockVariants,
    },
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
};

const withSearchFilter = (query = {}) => {
  const filter = {};
  const q = String(query.q || "").trim();

  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { sku: { $regex: q, $options: "i" } },
      { "variants.sku": { $regex: q, $options: "i" } },
      { "variants.size": { $regex: q, $options: "i" } },
    ];
  }

  return filter;
};

const toSummary = (items) => {
  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;

  items.forEach((item) => {
    if (item.status === "in_stock") inStockCount += 1;
    if (item.status === "low_stock") lowStockCount += 1;
    if (item.status === "out_of_stock") outOfStockCount += 1;
  });

  return {
    totalProducts: items.length,
    inStockCount,
    lowStockCount,
    outOfStockCount,
  };
};

const filterByStatus = (items, status) => {
  if (!status || status === "all") return items;
  return items.filter((item) => item.status === status);
};

const listInventory = async (query = {}) => {
  const filter = withSearchFilter(query);
  const rows = await Product.find(filter)
    .select(baseProjection)
    .populate("category", "name")
    .sort({ updatedAt: -1 })
    .lean();

  const mapped = rows.map(mapInventoryItem);
  const status = String(query.status || "all").trim();
  const items = filterByStatus(mapped, status);

  return {
    items,
    summary: toSummary(mapped),
  };
};

const listLowStock = async (query = {}) => {
  const data = await listInventory(query);
  return {
    items: data.items.filter((item) => item.status === "low_stock"),
  };
};

const listOutOfStock = async (query = {}) => {
  const data = await listInventory(query);
  return {
    items: data.items.filter((item) => item.status === "out_of_stock"),
  };
};

const findInventoryProduct = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid product id");
  }

  const product = await Product.findById(id).populate("category", "name");
  if (!product) throw new ApiError(404, "Product not found");

  return product;
};

const syncAggregateFieldsFromVariants = (product) => {
  const activeVariants = (Array.isArray(product.variants) ? product.variants : []).filter(
    (variant) => variant?.isActive !== false
  );

  const defaultVariant = activeVariants.find((variant) => variant.isDefault) || activeVariants[0] || null;
  const totalStock = activeVariants.reduce((sum, variant) => sum + Math.max(0, Number(variant.stock || 0)), 0);

  if (defaultVariant) {
    product.price = Number(defaultVariant.price || 0);
    product.comparePrice = Number(defaultVariant.discountPrice || 0);
    product.size = String(defaultVariant.size || product.size || "").trim().toUpperCase();
    if (!product.sku) {
      product.sku = String(defaultVariant.sku || "").trim();
    }
  }

  product.stock = totalStock;
};

const getInventoryByProductId = async (id) => {
  const product = await findInventoryProduct(id);
  return {
    item: mapInventoryItem(product),
  };
};

const updateProductInventory = async (id, payload = {}) => {
  const product = await findInventoryProduct(id);

  if (payload.lowStockThreshold !== undefined) {
    const threshold = Number(payload.lowStockThreshold);
    if (!Number.isFinite(threshold) || threshold < 0) {
      throw new ApiError(400, "Low stock threshold must be a non-negative number");
    }
    product.lowStockThreshold = Math.floor(threshold);
  }

  if (payload.stock !== undefined) {
    const nextStock = Number(payload.stock);
    if (!Number.isFinite(nextStock) || nextStock < 0) {
      throw new ApiError(400, "Stock must be a non-negative number");
    }

    const roundedStock = Math.floor(nextStock);
    const targetVariant = product.variants.find((variant) => variant.isDefault) || product.variants[0];
    if (!targetVariant) {
      throw new ApiError(400, "Product has no variants to update stock");
    }
    targetVariant.stock = roundedStock;
  }

  if (Array.isArray(payload.variants)) {
    payload.variants.forEach((inputVariant) => {
      const variantId = String(inputVariant?.variantId || inputVariant?._id || "");
      if (!variantId) return;

      const nextStock = Number(inputVariant?.stock);
      if (!Number.isFinite(nextStock) || nextStock < 0) {
        throw new ApiError(400, `Stock must be non-negative for variant ${variantId}`);
      }

      const variant = product.variants.id(variantId);
      if (!variant) {
        throw new ApiError(404, `Variant not found: ${variantId}`);
      }
      variant.stock = Math.floor(nextStock);
    });
  }

  syncAggregateFieldsFromVariants(product);
  await product.save();
  await product.populate("category", "name");

  const item = mapInventoryItem(product);
  if (item.status === "low_stock" || item.status === "out_of_stock") {
    await createLowStockAdminNotification({
      productId: item._id,
      productName: item.name,
      stock: item.stock,
      threshold: item.lowStockThreshold,
    });
  }

  return {
    item,
    message: "Inventory updated successfully",
  };
};

const updateVariantStock = async (productId, variantId, nextStock) => {
  const product = await findInventoryProduct(productId);
  const variant = product.variants.id(variantId);
  if (!variant) throw new ApiError(404, "Variant not found");

  const numericStock = Number(nextStock);
  if (!Number.isFinite(numericStock) || numericStock < 0) {
    throw new ApiError(400, "Variant stock must be a non-negative number");
  }

  variant.stock = Math.floor(numericStock);

  syncAggregateFieldsFromVariants(product);
  await product.save();
  await product.populate("category", "name");

  const item = mapInventoryItem(product);
  const updatedVariant = item.variants.find((row) => row._id === String(variantId)) || null;

  if (item.status === "low_stock" || item.status === "out_of_stock") {
    await createLowStockAdminNotification({
      productId: item._id,
      productName: item.name,
      stock: item.stock,
      threshold: item.lowStockThreshold,
    });
  }

  return {
    item,
    variant: updatedVariant,
    message: "Variant stock updated successfully",
  };
};

module.exports = {
  listInventory,
  listLowStock,
  listOutOfStock,
  getInventoryByProductId,
  updateProductInventory,
  updateVariantStock,
};
