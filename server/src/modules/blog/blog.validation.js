const { body } = require("express-validator");

const allowedStatuses = ["draft", "published"];

const createBlogValidation = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("slug").optional().isString(),
  body("excerpt").optional().isString(),
  body("content").trim().notEmpty().withMessage("Content is required"),
  body("coverImage").optional().isString(),
  body("tags").optional().isArray(),
  body("tags.*").optional().isString(),
  body("category").optional().isString(),
  body("author").optional().isString(),
  body("status").optional().isIn(allowedStatuses),
  body("publishedAt").optional({ nullable: true }).isISO8601().withMessage("publishedAt must be a valid date"),
  body("seoTitle").optional().isString(),
  body("seoDescription").optional().isString(),
];

const updateBlogValidation = [
  body("title").optional().isString(),
  body("slug").optional().isString(),
  body("excerpt").optional().isString(),
  body("content").optional().isString(),
  body("coverImage").optional().isString(),
  body("tags").optional().isArray(),
  body("tags.*").optional().isString(),
  body("category").optional().isString(),
  body("author").optional().isString(),
  body("status").optional().isIn(allowedStatuses),
  body("publishedAt").optional({ nullable: true }).isISO8601().withMessage("publishedAt must be a valid date"),
  body("seoTitle").optional().isString(),
  body("seoDescription").optional().isString(),
];

module.exports = {
  createBlogValidation,
  updateBlogValidation,
};
