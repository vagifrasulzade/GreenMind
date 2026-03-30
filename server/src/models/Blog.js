const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    excerpt: { type: String, default: "", trim: true },
    content: { type: String, default: "", trim: true },
    coverImage: { type: String, default: "", trim: true },
    tags: [{ type: String, trim: true }],
    category: { type: String, default: "General", trim: true },
    author: { type: String, default: "GreenMind Team", trim: true },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    publishedAt: { type: Date, default: null },
    seoTitle: { type: String, default: "", trim: true },
    seoDescription: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

blogSchema.pre("validate", function normalizeBlog() {
  this.title = String(this.title || "").trim();
  this.slug = String(this.slug || "").trim().toLowerCase();
  this.excerpt = String(this.excerpt || "").trim();
  this.content = String(this.content || "").trim();
  this.coverImage = String(this.coverImage || "").trim();
  this.category = String(this.category || "General").trim() || "General";
  this.author = String(this.author || "GreenMind Team").trim() || "GreenMind Team";
  this.seoTitle = String(this.seoTitle || "").trim();
  this.seoDescription = String(this.seoDescription || "").trim();

  if (!Array.isArray(this.tags)) {
    this.tags = [];
  }

  this.tags = this.tags
    .map((tag) => String(tag || "").trim())
    .filter(Boolean);

  if (this.status === "published") {
    if (!this.publishedAt) this.publishedAt = new Date();
  } else {
    this.publishedAt = null;
  }

  if (!this.excerpt && this.content) {
    this.excerpt = this.content.slice(0, 220);
  }
});

blogSchema.index({ slug: 1 }, { unique: true });
blogSchema.index({ status: 1, publishedAt: -1, createdAt: -1 });

module.exports = mongoose.model("Blog", blogSchema);