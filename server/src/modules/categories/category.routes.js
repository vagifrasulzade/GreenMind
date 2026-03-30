const express = require("express");
const { protect, adminOnly } = require("../../middlewares/auth.middleware");
const controller = require("./category.controller");

const router = express.Router();

router.get("/", controller.list);
router.post("/", protect, adminOnly, controller.create);
router.delete("/", protect, adminOnly, controller.removeEmpty);
router.put("/:id", protect, adminOnly, controller.update);
router.patch("/:id", protect, adminOnly, controller.update);
router.delete("/:id", protect, adminOnly, controller.remove);

module.exports = router;
