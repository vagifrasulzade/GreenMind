const Category = require("../../models/Category");
const Product = require("../../models/Product");
const generateSlug = require("../../utils/generateSlug");
const ApiError = require("../../utils/ApiError");

const listCategories = async () => Category.find().sort({ createdAt: -1 });

const createCategory = async ({ name, slug, image, icon, description, status, featured }) => {
  const normalizedName = String(name || "").trim();
  if (!normalizedName) throw new ApiError(400, "Category name is required");

  const existing = await Category.findOne({ name: { $regex: `^${normalizedName}$`, $options: "i" } });
  if (existing) throw new ApiError(409, "Category name already exists");

  const resolvedSlug = generateSlug(String(slug || normalizedName));
  const existingSlug = await Category.findOne({ slug: resolvedSlug });
  if (existingSlug) throw new ApiError(409, "Category slug already exists");

  return Category.create({
    name: normalizedName,
    slug: resolvedSlug,
    icon: String(icon || "").trim(),
    description: String(description || "").trim(),
    status: status === "hidden" ? "hidden" : "active",
    featured: Boolean(featured),
    image: String(image || "").trim(),
  });
};

const updateCategory = async (id, payload) => {
  const update = { ...payload };
  if (typeof payload.icon !== "undefined") update.icon = String(payload.icon || "").trim();
  if (typeof payload.description !== "undefined") update.description = String(payload.description || "").trim();
  if (typeof payload.image !== "undefined") update.image = String(payload.image || "").trim();
  if (typeof payload.featured !== "undefined") update.featured = Boolean(payload.featured);
  if (payload.status) update.status = payload.status === "hidden" ? "hidden" : "active";

  if (payload.name) {
    const normalizedName = String(payload.name).trim();
    const existing = await Category.findOne({
      _id: { $ne: id },
      name: { $regex: `^${normalizedName}$`, $options: "i" },
    });
    if (existing) throw new ApiError(409, "Category name already exists");

    update.name = normalizedName;
    update.slug = generateSlug(payload.slug || normalizedName);
  } else if (payload.slug) {
    update.slug = generateSlug(payload.slug);
  }

  if (update.slug) {
    const existingSlug = await Category.findOne({
      _id: { $ne: id },
      slug: update.slug,
    });
    if (existingSlug) throw new ApiError(409, "Category slug already exists");
  }

  const category = await Category.findByIdAndUpdate(id, update, { new: true });
  if (!category) throw new ApiError(404, "Category not found");
  return category;
};

const deleteCategory = async (id) => {
  const productsUsingCategory = await Product.countDocuments({ category: id });
  if (productsUsingCategory > 0) {
    throw new ApiError(409, "Cannot delete category while products are assigned to it");
  }

  const category = await Category.findByIdAndDelete(id);
  if (!category) throw new ApiError(404, "Category not found");
  return { ok: true };
};

const deleteEmptyCategories = async () => {
  const categories = await Category.find({}, { _id: 1, name: 1 });
  if (!categories.length) {
    return { deletedCount: 0, skippedCount: 0, skipped: [] };
  }

  const categoryIds = categories.map((category) => category._id);
  const productCounts = await Product.aggregate([
    { $match: { category: { $in: categoryIds } } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(productCounts.map((item) => [String(item._id), Number(item.count || 0)]));

  const deletableIds = [];
  const skipped = [];
  categories.forEach((category) => {
    const usedCount = countMap.get(String(category._id)) || 0;
    if (usedCount === 0) {
      deletableIds.push(category._id);
    } else {
      skipped.push({ id: String(category._id), name: category.name, productsUsingCategory: usedCount });
    }
  });

  if (deletableIds.length > 0) {
    await Category.deleteMany({ _id: { $in: deletableIds } });
  }

  return {
    deletedCount: deletableIds.length,
    skippedCount: skipped.length,
    skipped,
  };
};

module.exports = { listCategories, createCategory, updateCategory, deleteCategory, deleteEmptyCategories };
