const { body } = require("express-validator");
const { CATEGORY_SLUG_BY_NORMALIZED_KEY, normalizeCategoryKey } = require("../../constants/product-categories");

const isValidCategoryInput = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return false;
  if (raw.toLowerCase() === "general") return false;

  const objectIdPattern = /^[a-f\d]{24}$/i;
  if (objectIdPattern.test(raw)) return true;

  const normalized = normalizeCategoryKey(raw);
  return CATEGORY_SLUG_BY_NORMALIZED_KEY.has(normalized);
};

const booleanSanitizer = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") return true;
    if (value.toLowerCase() === "false") return false;
  }
  return value;
};

const variantValidation = [
  body("variants").optional().isArray({ min: 1 }).withMessage("At least one variant is required"),
  body("variants.*.size").trim().notEmpty().withMessage("Variant size is required"),
  body("variants.*.price").isFloat({ min: 0 }).withMessage("Variant price must be a positive number"),
  body("variants.*.discountPrice").optional().isFloat({ min: 0 }),
  body("variants.*.stock").isInt({ min: 0 }).withMessage("Variant stock cannot be negative"),
  body("variants.*.sku").optional().isString(),
  body("variants.*.isDefault").optional().isBoolean(),
  body("variants.*.isActive").optional().isBoolean(),
  body("sizes").optional().isArray({ min: 1 }).withMessage("At least one size is required"),
  body("sizes.*.name").optional().trim().notEmpty().withMessage("Size name is required"),
  body("sizes.*.price").optional().isFloat({ min: 0 }).withMessage("Size price must be a positive number"),
  body("sizes.*.stock").optional().isInt({ min: 0 }).withMessage("Size stock cannot be negative"),
];

const createProductValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("slug").optional().isString(),
  body("sku").optional().isString(),
  body("shortDescription").optional().isString(),
  body("description").optional().isString(),
  body("status").optional().isIn(["active", "draft", "archived"]),
  body("isActive").optional().isBoolean(),
  body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number"),
  body("comparePrice").optional().isFloat({ min: 0 }),
  body("stock").optional().isInt({ min: 0 }),
  body("lowStockThreshold").optional().isInt({ min: 0 }),
  body("tags").optional().isArray(),
  body("tags.*").optional().isString(),
  body("image").optional().isString(),
  ...variantValidation,
  body("isBestSeller").optional().customSanitizer(booleanSanitizer).isBoolean(),
  body("isBestSelling").optional().customSanitizer(booleanSanitizer).isBoolean(),
  body("isFeatured").optional().customSanitizer(booleanSanitizer).isBoolean(),
  body("category")
    .notEmpty()
    .withMessage("Category is required")
    .bail()
    .custom((value) => isValidCategoryInput(value))
    .withMessage("Category must be a valid category id, slug, or name"),
  body().custom((_, { req }) => {
    const hasVariants = Array.isArray(req.body?.variants) && req.body.variants.length > 0;
    const hasSizes = Array.isArray(req.body?.sizes) && req.body.sizes.length > 0;
    const hasStock = req.body?.stock !== undefined && req.body?.stock !== null;
    if (!hasVariants && !hasSizes && !hasStock) {
      throw new Error("Provide stock or size-based variants/sizes");
    }
    return true;
  }),
];

const updateProductValidation = [
  body("name").optional().isString(),
  body("slug").optional().isString(),
  body("sku").optional().isString(),
  body("shortDescription").optional().isString(),
  body("description").optional().isString(),
  body("status").optional().isIn(["active", "draft", "archived"]),
  body("isActive").optional().isBoolean(),
  body("price").optional().isFloat({ min: 0 }),
  body("comparePrice").optional().isFloat({ min: 0 }),
  body("stock").optional().isInt({ min: 0 }),
  body("lowStockThreshold").optional().isInt({ min: 0 }),
  body("tags").optional().isArray(),
  body("tags.*").optional().isString(),
  body("image").optional().isString(),
  body("variants").optional().isArray({ min: 1 }),
  body("variants.*.size").optional().isString(),
  body("variants.*.price").optional().isFloat({ min: 0 }),
  body("variants.*.discountPrice").optional().isFloat({ min: 0 }),
  body("variants.*.stock").optional().isInt({ min: 0 }),
  body("variants.*.sku").optional().isString(),
  body("variants.*.isDefault").optional().isBoolean(),
  body("variants.*.isActive").optional().isBoolean(),
  body("isBestSeller").optional().customSanitizer(booleanSanitizer).isBoolean(),
  body("isBestSelling").optional().customSanitizer(booleanSanitizer).isBoolean(),
  body("isFeatured").optional().customSanitizer(booleanSanitizer).isBoolean(),
  body("category")
    .optional()
    .custom((value) => isValidCategoryInput(value))
    .withMessage("Category must be a valid category id, slug, or name"),
];

const createReviewValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").optional().isEmail().withMessage("Email must be valid"),
  body("title").optional().isString(),
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
  body("comment").trim().notEmpty().withMessage("Comment is required"),
];

module.exports = { createProductValidation, updateProductValidation, createReviewValidation };
