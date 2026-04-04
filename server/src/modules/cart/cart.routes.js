const express = require("express");
const { protect } = require("../../middlewares/auth.middleware");
const controller = require("./cart.controller");

const router = express.Router();

router.use(protect);

router.get("/", controller.get);
router.post("/items", controller.addOrUpdateItem);
router.post("/merge", controller.mergeGuest);
router.patch("/items/:productId", controller.updateItemQuantity);
router.delete("/items/:productId", controller.removeItem);
router.patch("/coupon", controller.setCoupon);

module.exports = router;
