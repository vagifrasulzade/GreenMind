const Product = require("../../models/Product");
const Category = require("../../models/Category");
const Review = require("../../models/Review");
const mongoose = require("mongoose");
const generateSlug = require("../../utils/generateSlug");
const ApiError = require("../../utils/ApiError");
const { createAdminNotification } = require("../notifications/admin-notification.helper");
const {
  CATEGORY_DEFINITIONS,
  CATEGORY_SLUG_BY_NORMALIZED_KEY,
  normalizeCategoryKey,
} = require("../../constants/product-categories");

const UNKNOWN_CATEGORY_FILTER = new mongoose.Types.ObjectId("000000000000000000000000");
const ACCESSORIES_CATEGORY_SLUG = "accessories";
const GARDENING_CATEGORY_SLUG = "gardening";
const PLANT_SIZE_OPTIONS = ["S", "M", "L", "XL"];
const GARDENING_UNIT_OPTIONS = ["250 g", "500 g", "1 kg", "2 kg", "5 kg", "10 kg"];

const escapeRegex = (value) => String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toObjectIdString = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value instanceof mongoose.Types.ObjectId) return String(value);
  return "";
};

const buildCategoryQuery = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return null;

  const normalized = normalizeCategoryKey(raw);
  const canonicalSlug = CATEGORY_SLUG_BY_NORMALIZED_KEY.get(normalized) || normalized;
  const canonicalName = CATEGORY_DEFINITIONS.find((item) => item.slug === canonicalSlug)?.name;

  const or = [{ slug: canonicalSlug }];
  if (canonicalName) {
    or.push({ name: { $regex: `^${escapeRegex(canonicalName)}$`, $options: "i" } });
  }

  if (raw !== canonicalName) {
    or.push({ name: { $regex: `^${escapeRegex(raw)}$`, $options: "i" } });
  }

  return { $or: or };
};

const findCategoryByInput = async (value) => {
  const objectId = toObjectIdString(value);
  if (objectId && mongoose.Types.ObjectId.isValid(objectId)) {
    const byId = await Category.findById(objectId).select("_id name slug").lean();
    if (byId) return byId;
  }

  const query = buildCategoryQuery(value);
  if (!query) return null;
  return Category.findOne(query).select("_id name slug").lean();
};

const resolveVariantMode = (category) => {
  const slug = String(category?.slug || "").trim().toLowerCase();
  if (slug === ACCESSORIES_CATEGORY_SLUG) return "accessories";
  if (slug === GARDENING_CATEGORY_SLUG) return "gardening";
  return "plant";
};

const normalizeGardeningUnitInput = (value) => {
  const raw = String(value || "").trim().toLowerCase().replace(/\s+/g, "");
  const map = new Map([
    ["250g", "250 g"],
    ["500g", "500 g"],
    ["1kg", "1 kg"],
    ["2kg", "2 kg"],
    ["5kg", "5 kg"],
    ["10kg", "10 kg"],
  ]);
  return map.get(raw) || "";
};

const resolveCategory = async (categoryValue, { fallbackCategoryId = null, payload = {} } = {}) => {
  const directMatch = await findCategoryByInput(categoryValue);
  if (directMatch?._id) return directMatch;

  const tags = Array.isArray(payload.tags) ? payload.tags : [];
  for (const tag of tags) {
    const tagMatch = await findCategoryByInput(tag);
    if (tagMatch?._id) return tagMatch;
  }

  const fallbackMatch = await findCategoryByInput(fallbackCategoryId);
  if (fallbackMatch?._id) return fallbackMatch;

  throw new ApiError(
    400,
    "Category is invalid. Use one of: House Plants, Potter Plants, Seeds, Small Plants, Big Plants, Succulents, Terrariums, Gardening, Accessories"
  );
};

const toBoolean = (value, fallback = false) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value.toLowerCase() === "true";
  return fallback;
};

const toStockStatus = (stock, lowStockThreshold) => {
  const safeStock = Math.max(0, Number(stock || 0));
  const safeThreshold = Math.max(0, Number(lowStockThreshold || 0));
  if (safeStock === 0) return "out_of_stock";
  if (safeStock <= safeThreshold) return "low_stock";
  return "in_stock";
};

const normalizeVariants = (payload = {}, { variantMode = "plant" } = {}) => {
  const isAccessories = variantMode === "accessories";
  const hasVariants = Array.isArray(payload.variants) && payload.variants.length > 0;
  const sourceVariants = hasVariants
    ? payload.variants
    : Array.isArray(payload.sizes)
      ? payload.sizes.map((item, index) => ({
          size: item?.name,
          price: item?.price,
          discountPrice: payload.comparePrice,
          stock: item?.stock,
          sku: "",
          isDefault: index === 0,
          isActive: true,
        }))
      : [];

  let normalized = sourceVariants
    .map((variant) => ({
      size:
        variantMode === "accessories"
          ? ""
          : variantMode === "gardening"
            ? normalizeGardeningUnitInput(variant?.size)
            : String(variant?.size || "").trim().toUpperCase(),
      price: Number(variant?.price || 0),
      discountPrice: Number(variant?.discountPrice || 0),
      stock: Math.max(0, Number(variant?.stock || 0)),
      sku: String(variant?.sku || "").trim(),
      isDefault: Boolean(variant?.isDefault),
      isActive: typeof variant?.isActive === "boolean" ? Boolean(variant.isActive) : true,
    }))
    .filter((variant) => (isAccessories ? true : Boolean(variant.size)));

  if (normalized.length === 0) {
    const fallbackSize =
      variantMode === "accessories"
        ? ""
        : variantMode === "gardening"
          ? normalizeGardeningUnitInput(payload.size) || GARDENING_UNIT_OPTIONS[0]
          : String(payload.size || "M").trim().toUpperCase() || "M";
    normalized.push({
      size: fallbackSize,
      price: Number(payload.price || 0),
      discountPrice: Number(payload.comparePrice || 0),
      stock: Math.max(0, Number(payload.stock || 0)),
      sku: "",
      isDefault: true,
      isActive: true,
    });
  }

  if (variantMode === "plant") {
    normalized.forEach((variant) => {
      if (!PLANT_SIZE_OPTIONS.includes(variant.size)) {
        throw new ApiError(400, `Invalid size option for plant category: ${variant.size}`);
      }
    });
  }

  if (variantMode === "gardening") {
    normalized.forEach((variant) => {
      if (!GARDENING_UNIT_OPTIONS.includes(variant.size)) {
        throw new ApiError(400, `Invalid unit option for gardening category: ${variant.size}`);
      }
    });
  }

  if (isAccessories && normalized.length > 1) {
    const defaultVariant = normalized.find((variant) => variant.isDefault) || normalized[0];
    const totalStock = normalized.reduce((sum, variant) => sum + Math.max(0, Number(variant.stock || 0)), 0);
    normalized = [
      {
        size: "",
        price: Number(defaultVariant?.price || payload.price || 0),
        discountPrice: Number(defaultVariant?.discountPrice || payload.comparePrice || 0),
        stock: totalStock,
        sku: String(defaultVariant?.sku || "").trim(),
        isDefault: true,
        isActive: defaultVariant?.isActive !== false,
      },
    ];
  }

  if (!isAccessories) {
    const sizes = new Set();
    normalized.forEach((variant) => {
      if (sizes.has(variant.size)) {
        throw new ApiError(400, `Duplicate variant size: ${variant.size}`);
      }
      sizes.add(variant.size);
    });
  }

  const hasDefault = normalized.some((variant) => variant.isDefault);
  if (!hasDefault) normalized[0].isDefault = true;
  if (normalized.filter((variant) => variant.isDefault).length > 1) {
    let firstFound = false;
    normalized.forEach((variant) => {
      if (variant.isDefault && !firstFound) {
        firstFound = true;
      } else {
        variant.isDefault = false;
      }
    });
  }

  return normalized;
};

const normalizeProductPayload = (payload = {}, currentProduct = null, { variantMode = "plant" } = {}) => {
  const isAccessories = variantMode === "accessories";
  const resolvedImage = payload.image || payload.images?.[0] || "";
  const bestSellerFallback = Boolean(currentProduct?.isBestSeller ?? currentProduct?.isBestSelling ?? false);
  const featuredFallback = Boolean(currentProduct?.isFeatured ?? false);
  const resolvedIsBestSeller = toBoolean(payload.isBestSeller ?? payload.isBestSelling, bestSellerFallback);
  const variants = normalizeVariants(payload, { variantMode });
  const defaultVariant = variants.find((variant) => variant.isDefault) || variants[0];
  const totalVariantStock = variants.reduce((sum, variant) => sum + Math.max(0, Number(variant.stock || 0)), 0);
  const hasSizeBasedStock =
    (Array.isArray(payload.variants) && payload.variants.length > 0) ||
    (Array.isArray(payload.sizes) && payload.sizes.length > 0);
  const normalizedTags = Array.isArray(payload.tags)
    ? payload.tags.map((tag) => String(tag || "").trim().toLowerCase()).filter(Boolean)
    : [];

  const explicitStock = payload.stock === undefined ? undefined : Math.max(0, Number(payload.stock || 0));
  const resolvedStock = hasSizeBasedStock ? totalVariantStock : explicitStock === undefined ? totalVariantStock : explicitStock;
  const resolvedThreshold = Math.max(0, Number(payload.lowStockThreshold ?? 15));

  return {
    ...payload,
    status: payload.status || "active",
    isActive: toBoolean(payload.isActive, payload.status ? payload.status !== "archived" : true),
    sku: String(payload.sku || defaultVariant.sku || "").trim(),
    shortDescription: String(payload.shortDescription || "").trim(),
    image: resolvedImage,
    images: payload.images?.length ? payload.images : resolvedImage ? [resolvedImage] : [],
    variants,
    sizes: isAccessories
      ? []
      : variants.map((variant) => ({
          name: variant.size,
          price: Number(variant.price || 0),
          stock: Number(variant.stock || 0),
        })),
    tags: [...new Set(normalizedTags)],
    size: isAccessories ? "" : defaultVariant.size,
    price: defaultVariant.price,
    comparePrice: defaultVariant.discountPrice,
    stock: resolvedStock,
    lowStockThreshold: resolvedThreshold,
    isBestSeller: resolvedIsBestSeller,
    isBestSelling: resolvedIsBestSeller,
    isFeatured: toBoolean(payload.isFeatured, featuredFallback),
  };
};

const listProducts = async (query) => {
  const {
    category,
    minPrice,
    maxPrice,
    size,
    status = "active",
    bestSeller,
    q,
    sort = "newest",
    page = 1,
    limit = 9,
  } = query;
  const filter = {};
  if (category && String(category).toLowerCase() !== "all") {
    const categoryMatch = await findCategoryByInput(category);
    filter.category = categoryMatch?._id || UNKNOWN_CATEGORY_FILTER;
  }
  if (size) filter["variants.size"] = { $regex: `^${escapeRegex(String(size).trim())}$`, $options: "i" };
  if (status && status !== "all") filter.status = status;
  if (q) filter.name = { $regex: String(q), $options: "i" };
  if (bestSeller === "true" || bestSeller === true || bestSeller === "1") {
    filter.$or = [{ isBestSeller: true }, { isBestSelling: true }];
  }
  if (minPrice || maxPrice) filter.price = {};
  if (minPrice) filter.price.$gte = Number(minPrice);
  if (maxPrice) filter.price.$lte = Number(maxPrice);

  const sortMap = {
    newest: { createdAt: -1 },
    priceAsc: { price: 1 },
    priceDesc: { price: -1 },
    name: { name: 1 },
  };

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).populate("category").sort(sortMap[sort] || sortMap.newest).skip(skip).limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  const productIds = products.map((product) => product._id);
  const reviewStats = await Review.aggregate([
    { $match: { product: { $in: productIds }, status: "approved" } },
    { $group: { _id: "$product", averageRating: { $avg: "$rating" }, reviewCount: { $sum: 1 } } },
  ]);
  const statsMap = new Map(reviewStats.map((item) => [String(item._id), item]));

  const enriched = products.map((product) => {
    const stat = statsMap.get(String(product._id));
    const data = product.toObject();
    const lowStockThreshold = Number(data.lowStockThreshold ?? 15);
    return {
      ...data,
      sku: String(data.sku || data.variants?.find((variant) => variant?.isDefault)?.sku || ""),
      lowStockThreshold,
      stockStatus: toStockStatus(data.stock, lowStockThreshold),
      rating: Number(Number(stat?.averageRating || 0).toFixed(1)),
      reviewCount: Number(stat?.reviewCount || 0),
    };
  });

  return { products: enriched, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } };
};

const getBestSelling = async (query = {}) => {
  const limit = Math.min(24, Math.max(1, Number(query.limit || 8)));
  const products = await Product.find({
    status: "active",
    $or: [{ isBestSeller: true }, { isBestSelling: true }],
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("category", "name");

  const reviewStats = await Review.aggregate([
    { $match: { product: { $in: products.map((product) => product._id) }, status: "approved" } },
    { $group: { _id: "$product", averageRating: { $avg: "$rating" }, reviewCount: { $sum: 1 } } },
  ]);
  const statsMap = new Map(reviewStats.map((item) => [String(item._id), item]));

  return products.map((product) => ({
    _id: product._id,
    slug: product.slug,
    title: product.name,
    name: product.name,
    price: product.price,
    stock: product.stock,
    image: product.image || product.images?.[0] || "",
    category: product.category,
    status: product.status,
    isBestSeller: Boolean(product.isBestSeller),
    rating: Number(Number(statsMap.get(String(product._id))?.averageRating || 0).toFixed(1)),
    reviewCount: Number(statsMap.get(String(product._id))?.reviewCount || 0),
  }));
};

const getByIdentifier = async (identifier) => {
  const filter = mongoose.Types.ObjectId.isValid(identifier)
    ? { _id: identifier }
    : { slug: identifier };

  const product = await Product.findOne(filter).populate("category");
  if (!product) throw new ApiError(404, "Product not found");
  const [stats, approvedReviewsRaw] = await Promise.all([
    Review.aggregate([
      { $match: { product: product._id, status: "approved" } },
      { $group: { _id: "$product", averageRating: { $avg: "$rating" }, reviewCount: { $sum: 1 } } },
    ]),
    Review.find({ product: product._id, status: "approved" }).sort({ createdAt: -1 }).limit(20).lean(),
  ]);

  const rating = Number(stats?.[0]?.averageRating || 0);
  const reviewCount = Number(stats?.[0]?.reviewCount || 0);
  const reviews = approvedReviewsRaw.map((review) => ({
    id: String(review._id),
    author: String(review.name || "Guest"),
    rating: Number(review.rating || 0),
    comment: String(review.comment || ""),
    createdAt: review.createdAt,
  }));

  const data = product.toObject();
  const lowStockThreshold = Number(data.lowStockThreshold ?? 15);
  return {
    ...data,
    sku: String(data.sku || data.variants?.find((variant) => variant?.isDefault)?.sku || ""),
    lowStockThreshold,
    stockStatus: toStockStatus(data.stock, lowStockThreshold),
    rating: Number(rating.toFixed(1)),
    reviewCount,
    reviews,
  };
};

const listReviewsByIdentifier = async (identifier) => {
  const product = await getByIdentifier(identifier);
  return {
    productId: String(product._id),
    rating: Number(product.rating || 0),
    reviewCount: Number(product.reviewCount || 0),
    reviews: Array.isArray(product.reviews) ? product.reviews : [],
  };
};

const createReviewForProduct = async (identifier, payload = {}) => {
  const productFilter = mongoose.Types.ObjectId.isValid(identifier) ? { _id: identifier } : { slug: identifier };
  const product = await Product.findOne(productFilter).select("_id name");
  if (!product) throw new ApiError(404, "Product not found");

  const rating = Number(payload.rating || 0);
  if (!rating || rating < 1 || rating > 5) throw new ApiError(400, "Rating must be between 1 and 5");
  const name = String(payload.name || "").trim();
  const comment = String(payload.comment || "").trim();
  if (!name) throw new ApiError(400, "Name is required");
  if (!comment) throw new ApiError(400, "Comment is required");

  const review = await Review.create({
    product: product._id,
    user: payload.userId || null,
    name,
    email: String(payload.email || "").trim(),
    title: String(payload.title || "").trim(),
    rating,
    comment,
    status: "pending",
  });

  await createAdminNotification({
    title: `New review submitted for ${product.name}`,
    message: `${name} submitted a ${rating}/5 review and it is pending approval.`,
    type: "review",
    relatedEntityId: review._id,
    relatedEntityType: "review",
    targetPath: "/admin/reviews",
  });

  const pendingCount = await Review.countDocuments({ status: "pending" });
  await createAdminNotification({
    title: "Pending reviews",
    message: `${pendingCount} review${pendingCount === 1 ? "" : "s"} waiting for moderation.`,
    type: "pending_action",
    relatedEntityId: review._id,
    relatedEntityType: "review",
    targetPath: "/admin/reviews",
    metadata: { pendingCount },
  });

  return {
    id: String(review._id),
    status: review.status,
    message: "Your review has been submitted and is awaiting approval.",
  };
};

const createProduct = async (payload) => {
  const category = await resolveCategory(payload.category, { payload });
  const normalized = normalizeProductPayload(payload, null, { variantMode: resolveVariantMode(category) });
  const name = normalized.name;
  const slugSource = normalized.slug || name;
  const slug = generateSlug(slugSource);
  const existing = await Product.findOne({ slug });
  if (existing) throw new ApiError(409, "Product slug already exists");
  return Product.create({ ...normalized, category: category._id, name, slug });
};

const updateProduct = async (id, payload) => {
  const existing = await Product.findById(id);
  if (!existing) throw new ApiError(404, "Product not found");

  const category = payload.category
    ? await resolveCategory(payload.category, { fallbackCategoryId: existing.category, payload: { ...existing.toObject(), ...payload } })
    : await resolveCategory(existing.category, { fallbackCategoryId: existing.category, payload: { ...existing.toObject(), ...payload } });

  const update = normalizeProductPayload(payload, existing, { variantMode: resolveVariantMode(category) });
  update.category = category._id;

  if (payload.name || payload.slug) {
    update.slug = generateSlug(payload.slug || payload.name);
    const duplicate = await Product.findOne({ _id: { $ne: id }, slug: update.slug });
    if (duplicate) throw new ApiError(409, "Product slug already exists");
  }

  const product = await Product.findByIdAndUpdate(id, update, { new: true });
  return product;
};

const deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new ApiError(404, "Product not found");
  return { ok: true };
};

module.exports = {
  listProducts,
  getBestSelling,
  getByIdentifier,
  listReviewsByIdentifier,
  createReviewForProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
