const Blog = require("../../models/Blog");
const ApiError = require("../../utils/ApiError");
const generateSlug = require("../../utils/generateSlug");

const ADMIN_STATUSES = new Set(["draft", "published"]);

const toArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const normalizePayload = (payload, isCreate = false) => {
  const next = { ...payload };

  if (typeof next.title !== "undefined") {
    next.title = String(next.title || "").trim();
  }
  if (typeof next.slug !== "undefined") {
    next.slug = generateSlug(String(next.slug || ""));
  } else if (isCreate && next.title) {
    next.slug = generateSlug(next.title);
  }
  if (typeof next.excerpt !== "undefined") {
    next.excerpt = String(next.excerpt || "").trim();
  }
  if (typeof next.content !== "undefined") {
    next.content = String(next.content || "").trim();
  }
  if (typeof next.coverImage !== "undefined") {
    next.coverImage = String(next.coverImage || "").trim();
  }
  if (typeof next.category !== "undefined") {
    next.category = String(next.category || "").trim() || "General";
  }
  if (typeof next.author !== "undefined") {
    next.author = String(next.author || "").trim() || "GreenMind Team";
  }
  if (typeof next.seoTitle !== "undefined") {
    next.seoTitle = String(next.seoTitle || "").trim();
  }
  if (typeof next.seoDescription !== "undefined") {
    next.seoDescription = String(next.seoDescription || "").trim();
  }

  if (typeof next.tags !== "undefined") {
    next.tags = toArray(next.tags)
      .map((tag) => String(tag || "").trim())
      .filter(Boolean);
  }

  if (typeof next.status !== "undefined" && !ADMIN_STATUSES.has(next.status)) {
    throw new ApiError(400, "Invalid blog status");
  }

  if (next.status === "published") {
    next.publishedAt = next.publishedAt ? new Date(next.publishedAt) : new Date();
  }
  if (next.status === "draft") {
    next.publishedAt = null;
  }

  return next;
};

const ensureSlugUniqueness = async (slug, excludeId) => {
  if (!slug) throw new ApiError(400, "Slug is required");
  const existing = await Blog.findOne({
    slug,
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  }).lean();
  if (existing) {
    throw new ApiError(409, "Blog slug already exists");
  }
};

const listBlogs = async ({ isAdmin = false, query = {} } = {}) => {
  const q = String(query.q || "").trim();
  const status = String(query.status || "").trim();
  const limit = Math.min(Math.max(Number(query.limit || (isAdmin ? 50 : 12)), 1), 200);

  const filter = {};
  if (!isAdmin) {
    filter.status = "published";
  }
  if (isAdmin && status && ADMIN_STATUSES.has(status)) {
    filter.status = status;
  }
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { excerpt: { $regex: q, $options: "i" } },
      { content: { $regex: q, $options: "i" } },
      { category: { $regex: q, $options: "i" } },
      { author: { $regex: q, $options: "i" } },
      { tags: { $elemMatch: { $regex: q, $options: "i" } } },
    ];
  }

  const sort = isAdmin ? { updatedAt: -1, createdAt: -1 } : { publishedAt: -1, createdAt: -1 };

  return Blog.find(filter).sort(sort).limit(limit);
};

const getBlogById = async (id, { isAdmin = false } = {}) => {
  const blog = await Blog.findById(id);
  if (!blog) throw new ApiError(404, "Blog post not found");

  if (!isAdmin && blog.status !== "published") {
    throw new ApiError(404, "Blog post not found");
  }

  return blog;
};

const getBlogBySlug = async (slug, { isAdmin = false } = {}) => {
  const normalizedSlug = generateSlug(slug);
  if (!normalizedSlug) throw new ApiError(400, "Invalid slug");

  const filter = isAdmin ? { slug: normalizedSlug } : { slug: normalizedSlug, status: "published" };
  const blog = await Blog.findOne(filter);
  if (!blog) throw new ApiError(404, "Blog post not found");

  return blog;
};

const createBlog = async (payload) => {
  const normalized = normalizePayload(payload, true);

  if (!normalized.title) throw new ApiError(400, "Title is required");
  if (!normalized.content) throw new ApiError(400, "Content is required");
  if (!normalized.slug) normalized.slug = generateSlug(normalized.title);

  await ensureSlugUniqueness(normalized.slug);
  const blog = await Blog.create(normalized);
  return blog;
};

const updateBlog = async (id, payload) => {
  const existing = await Blog.findById(id);
  if (!existing) throw new ApiError(404, "Blog post not found");

  const normalized = normalizePayload(payload, false);
  if (normalized.slug) {
    await ensureSlugUniqueness(normalized.slug, id);
  }

  Object.assign(existing, normalized);
  await existing.save();
  return existing;
};

const deleteBlog = async (id) => {
  const deleted = await Blog.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, "Blog post not found");
  return deleted;
};

module.exports = {
  listBlogs,
  getBlogById,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
};
