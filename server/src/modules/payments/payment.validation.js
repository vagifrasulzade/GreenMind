const { body, param } = require("express-validator");
const mongoose = require("mongoose");

const isDigits = (v) => typeof v === "string" && /^\d+$/.test(v);

const createCardValidation = [
  body("cardholderName").isString().trim().notEmpty().withMessage("Cardholder name is required"),
  body("cardNumber")
    .custom((v) => isDigits(v) && v.length === 16)
    .withMessage("Card number must be exactly 16 digits"),
  body("expMonth").isInt({ min: 1, max: 12 }).withMessage("Expiry month must be 1-12"),
  body("expYear")
    .isInt()
    .withMessage("Expiry year is required")
    .custom((v) => Number(v) >= new Date().getFullYear() && Number(v) <= new Date().getFullYear() + 25)
    .withMessage("Expiry year is invalid"),
  body("cvv")
    .custom((v) => isDigits(v) && (v.length === 3 || v.length === 4))
    .withMessage("CVV must be 3-4 digits"),
  body("isDefault").optional().isBoolean(),
];

const cardIdValidation = [
  param("id")
    .custom((v) => mongoose.Types.ObjectId.isValid(v))
    .withMessage("Invalid card id"),
];

module.exports = { createCardValidation, cardIdValidation };

