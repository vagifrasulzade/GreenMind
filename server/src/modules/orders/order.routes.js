const express = require("express");
const { protect, adminOnly } = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const controller = require("./order.controller");
const { createOrderValidation, updateStatusValidation } = require("./order.validation");

const router = express.Router();

router.use(protect);

router.post("/", createOrderValidation, validate, controller.create);
router.get("/", controller.listMy);
router.get("/:id", controller.byId);
router.patch("/:id/status", adminOnly, updateStatusValidation, validate, controller.updateStatus);
router.delete("/:id", adminOnly, controller.remove);

module.exports = router;
