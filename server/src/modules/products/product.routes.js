const express = require("express");
const { protect, adminOnly } = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const controller = require("./product.controller");
const { createProductValidation, updateProductValidation, createReviewValidation } = require("./product.validation");

const router = express.Router();

router.get("/", controller.list);
router.get("/best-sellers", controller.bestSelling);
router.get("/best-selling", controller.bestSelling);
router.get("/:slug/reviews", controller.reviewsByIdentifier);
router.post("/:id/reviews", createReviewValidation, validate, controller.createReview);
router.get("/:slug", controller.byIdentifier);
router.post("/", protect, adminOnly, createProductValidation, validate, controller.create);
router.put("/:id", protect, adminOnly, updateProductValidation, validate, controller.update);
router.patch("/:id", protect, adminOnly, updateProductValidation, validate, controller.update);
router.delete("/:id", protect, adminOnly, controller.remove);

module.exports = router;
