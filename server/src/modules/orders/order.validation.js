const { body } = require("express-validator");

const createOrderValidation = [
  body("shippingAddress.fullName").notEmpty().withMessage("Full name is required"),
  body("shippingAddress.email").isEmail().withMessage("Valid email is required"),
  body("shippingAddress.phone").notEmpty().withMessage("Phone is required"),
  body("shippingAddress.street").notEmpty().withMessage("Street is required"),
  body("shippingAddress.city").notEmpty().withMessage("City is required"),
  body("shippingAddress.zip").notEmpty().withMessage("ZIP is required"),
  body("shippingAddress.country").notEmpty().withMessage("Country is required"),
];

const updateStatusValidation = [
  body("status")
    .isIn(["pending", "paid", "processing", "shipped", "delivered", "cancelled"])
    .withMessage("Invalid order status"),
  body("trackingNumber").optional().isString(),
];

module.exports = { createOrderValidation, updateStatusValidation };
