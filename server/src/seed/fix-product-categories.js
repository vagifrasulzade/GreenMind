const mongoose = require("mongoose");

const connectDb = require("../config/db");
const Category = require("../models/Category");
const Product = require("../models/Product");
const {
  CATEGORY_SLUG_BY_NORMALIZED_KEY,
  normalizeCategoryKey,
} = require("../constants/product-categories");

const categoryLookupKeys = (category) => {
  const keys = [];
  if (!category) return keys;

  keys.push(String(category._id));
  if (category.slug) keys.push(normalizeCategoryKey(category.slug));
  if (category.name) keys.push(normalizeCategoryKey(category.name));

  return keys.filter(Boolean);
};

const resolveCategoryFromValue = (value, byKey) => {
  const raw = String(value || "").trim();
  if (!raw) return null;

  if (byKey.has(raw)) return byKey.get(raw);

  const normalized = normalizeCategoryKey(raw);
  if (byKey.has(normalized)) return byKey.get(normalized);

  const canonicalSlug = CATEGORY_SLUG_BY_NORMALIZED_KEY.get(normalized);
  if (canonicalSlug && byKey.has(canonicalSlug)) return byKey.get(canonicalSlug);

  return null;
};

const resolveProductCategory = (product, byKey) => {
  const fromCategory = resolveCategoryFromValue(product.category, byKey);
  if (fromCategory) return fromCategory;

  const tags = Array.isArray(product.tags) ? product.tags : [];
  for (const tag of tags) {
    const fromTag = resolveCategoryFromValue(tag, byKey);
    if (fromTag) return fromTag;
  }

  return null;
};

const run = async () => {
  await connectDb();

  const categories = await Category.find().select("_id name slug").lean();
  if (!categories.length) {
    throw new Error("No categories found. Seed categories first.");
  }

  const categoryByKey = new Map();
  categories.forEach((category) => {
    categoryLookupKeys(category).forEach((key) => categoryByKey.set(key, category));
  });

  const products = await Product.find().select("_id name slug category tags").lean();
  let inspected = 0;
  let updated = 0;
  let unchanged = 0;
  const unresolved = [];

  for (const product of products) {
    inspected += 1;
    const resolvedCategory = resolveProductCategory(product, categoryByKey);
    if (!resolvedCategory?._id) {
      unchanged += 1;
      unresolved.push({ id: String(product._id), name: product.name, category: product.category || null });
      continue;
    }

    const currentCategoryId = String(product.category || "");
    const nextCategoryId = String(resolvedCategory._id);

    if (currentCategoryId === nextCategoryId) {
      unchanged += 1;
      continue;
    }

    await Product.updateOne({ _id: product._id }, { $set: { category: resolvedCategory._id } });
    updated += 1;
  }

  console.log("[fix-product-categories] Completed");
  console.log(
    JSON.stringify(
      {
        inspected,
        updated,
        unchanged,
        unresolvedCount: unresolved.length,
      },
      null,
      2
    )
  );

  if (unresolved.length > 0) {
    console.log("[fix-product-categories] Unresolved products (first 20):");
    console.log(JSON.stringify(unresolved.slice(0, 20), null, 2));
  }

  await mongoose.disconnect();
};

run()
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error("[fix-product-categories] Failed");
    console.error(error);
    await mongoose.disconnect();
    process.exit(1);
  });
