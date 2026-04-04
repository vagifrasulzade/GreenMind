const mongoose = require("mongoose");
const { CATEGORY_DEFINITIONS } = require("../constants/product-categories");

const ALLOWED_PRODUCT_CATEGORIES = CATEGORY_DEFINITIONS.map((item) => item.name.toLowerCase());

const productVariantSchema = new mongoose.Schema(
  {
    size: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String, default: "" },
    isDefault: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const productSizeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    sku: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    status: { type: String, enum: ["active", "draft", "archived"], default: "active" },
    isActive: { type: Boolean, default: true },
    price: { type: Number, required: true },
    oldPrice: { type: Number, default: 0 },
    comparePrice: { type: Number, default: 0 },
    discountPercent: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 15, min: 0 },
    size: { type: String, default: "" },
    image: { type: String, default: "" },
    images: [{ type: String }],
    isBestSeller: { type: Boolean, default: false },
    // Legacy compatibility for old seed/data payloads.
    isBestSelling: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    sizes: [productSizeSchema],
    variants: [productVariantSchema],
    tags: [{ type: String }],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      validate: {
        validator: async function validateCategoryObjectId(value) {
          if (!mongoose.isValidObjectId(value)) return false;
          const Category = mongoose.models.Category;
          if (!Category) return true;

          const categoryDoc = await Category.findById(value).select("name").lean();
          if (!categoryDoc?.name) return false;

          return ALLOWED_PRODUCT_CATEGORIES.includes(String(categoryDoc.name).trim().toLowerCase());
        },
        message: `Category must be one of: ${ALLOWED_PRODUCT_CATEGORIES.join(", ")}`,
      },
    },
  },
  { timestamps: true }
);

productSchema.pre("validate", function syncLegacyAndMedia() {
  if (typeof this.isBestSeller === "undefined" && typeof this.isBestSelling !== "undefined") {
    this.isBestSeller = this.isBestSelling;
  }
  if (typeof this.isBestSelling === "undefined" && typeof this.isBestSeller !== "undefined") {
    this.isBestSelling = this.isBestSeller;
  }

  if ((!this.image || this.image.trim() === "") && Array.isArray(this.images) && this.images.length > 0) {
    this.image = this.images[0];
  }
  if ((!this.images || this.images.length === 0) && this.image) {
    this.images = [this.image];
  }

  if (!this.shortDescription && this.description) {
    this.shortDescription = String(this.description).slice(0, 240);
  }

  if (!Array.isArray(this.tags)) {
    this.tags = [];
  }
  this.tags = this.tags
    .map((tag) => String(tag || "").trim())
    .filter(Boolean);

  if ((!Array.isArray(this.variants) || this.variants.length === 0) && Array.isArray(this.sizes) && this.sizes.length > 0) {
    this.variants = this.sizes.map((sizeItem, index) => ({
      size: String(sizeItem?.name || this.size || "").trim().toUpperCase(),
      price: Number(sizeItem?.price || 0),
      discountPrice: Number(this.comparePrice || this.oldPrice || 0),
      stock: Number(sizeItem?.stock || 0),
      sku: "",
      isDefault: index === 0,
      isActive: true,
    }));
  }

  if (Array.isArray(this.variants) && this.variants.length > 0) {
    let defaultVariant = this.variants.find((variant) => variant.isDefault);
    if (!defaultVariant) {
      defaultVariant = this.variants[0];
      defaultVariant.isDefault = true;
    }

    this.size = String(defaultVariant.size || "").trim().toUpperCase();
    this.price = Number(defaultVariant.price || 0);
    this.comparePrice = Number(defaultVariant.discountPrice || 0);
    this.oldPrice = this.comparePrice;
    this.stock = this.variants.reduce((sum, variant) => sum + Math.max(0, Number(variant?.stock || 0)), 0);
    if (!this.sku) {
      this.sku = String(defaultVariant.sku || "").trim();
    }
  } else {
    this.variants = [
      {
        size: this.size || "",
        price: Number(this.price || 0),
        discountPrice: Number(this.comparePrice || 0),
        stock: Number(this.stock || 0),
        sku: "",
        isDefault: true,
        isActive: true,
      },
    ];
  }

  if (Array.isArray(this.variants) && this.variants.length > 0) {
    this.sizes = this.variants
      .map((variant) => ({
        name: String(variant?.size || "").trim().toUpperCase(),
        price: Number(variant?.price || 0),
        stock: Math.max(0, Number(variant?.stock || 0)),
      }))
      .filter((item) => Boolean(item.name));
  } else if (!Array.isArray(this.sizes)) {
    this.sizes = [];
  }

  if (Number(this.oldPrice || 0) > 0 && Number(this.comparePrice || 0) <= 0) {
    this.comparePrice = Number(this.oldPrice || 0);
  }
  if (Number(this.comparePrice || 0) > 0 && Number(this.oldPrice || 0) <= 0) {
    this.oldPrice = Number(this.comparePrice || 0);
  }

  const currentPrice = Number(this.price || 0);
  const currentCompare = Number(this.comparePrice || this.oldPrice || 0);
  if (Number(this.discountPercent || 0) > 0) {
    this.discountPercent = Number(Math.round(Number(this.discountPercent || 0)));
  } else if (currentCompare > currentPrice && currentPrice > 0) {
    const ratio = ((currentCompare - currentPrice) / currentCompare) * 100;
    this.discountPercent = Number(Math.round(ratio));
  } else {
    this.discountPercent = Number(this.discountPercent || 0);
  }

  if (!Number.isFinite(Number(this.lowStockThreshold)) || Number(this.lowStockThreshold) < 0) {
    this.lowStockThreshold = 15;
  }

  if (this.status === "archived") {
    this.isActive = false;
  } else if (typeof this.isActive !== "boolean") {
    this.isActive = this.status === "active";
  }

});

productSchema.index({ status: 1, isBestSeller: 1, createdAt: -1 });

module.exports = mongoose.model("Product", productSchema);
