const express = require("express");

const { protect, adminOnly } = require("../middlewares/auth.middleware");
const controller = require("../controllers/inventoryController");

const router = express.Router();

router.use(protect, adminOnly);

router.get("/", controller.listInventory);
router.get("/low-stock", controller.lowStock);
router.get("/out-of-stock", controller.outOfStock);
router.get("/:id", controller.getById);
router.patch("/:id", controller.patchInventory);
router.patch("/:id/stock", controller.patchStock);
router.patch("/:id/variants/:variantId", controller.patchVariantStock);

module.exports = router;
