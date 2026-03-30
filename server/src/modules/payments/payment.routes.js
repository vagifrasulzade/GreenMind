const express = require("express");
const { protect } = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const controller = require("./payment.controller");
const { createCardValidation, cardIdValidation } = require("./payment.validation");

const router = express.Router();

router.use(protect);

router.get("/cards", controller.listCards);
router.post("/cards", createCardValidation, validate, controller.createCard);
router.patch("/cards/:id/default", cardIdValidation, validate, controller.setDefault);
router.delete("/cards/:id", cardIdValidation, validate, controller.removeCard);

module.exports = router;

