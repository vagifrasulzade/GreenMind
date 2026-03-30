const express = require("express");

const { protect, adminOnly } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const controller = require("../controllers/productController");
const { createProductValidation, updateProductValidation, createReviewValidation } = require("../modules/products/product.validation");

const router = express.Router();

router.get("/", controller.list);
router.get("/best-sellers", controller.bestSelling);
router.get("/best-selling", controller.bestSelling);
router.get("/:id/reviews", controller.reviewsByIdentifier);
router.post("/:id/reviews", createReviewValidation, validate, controller.createReview);
router.get("/:id", controller.byIdentifier);
router.post("/", protect, adminOnly, createProductValidation, validate, controller.create);
router.put("/:id", protect, adminOnly, updateProductValidation, validate, controller.update);
router.patch("/:id", protect, adminOnly, updateProductValidation, validate, controller.update);
router.delete("/:id", protect, adminOnly, controller.remove);

module.exports = router;
