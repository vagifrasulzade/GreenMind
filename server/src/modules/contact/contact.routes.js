const express = require("express");

const { protect, adminOnly } = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const controller = require("./contact.controller");
const { createContactValidation, updateContactStatusValidation } = require("./contact.validation");

const router = express.Router();

router.post("/", createContactValidation, validate, controller.create);

router.get("/admin", protect, adminOnly, controller.listAdmin);
router.get("/admin/:id", protect, adminOnly, controller.byIdAdmin);
router.patch("/admin/:id/status", protect, adminOnly, updateContactStatusValidation, validate, controller.patchStatusAdmin);
router.delete("/admin/:id", protect, adminOnly, controller.removeAdmin);

module.exports = router;
