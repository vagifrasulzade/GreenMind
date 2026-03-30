const { body } = require("express-validator");

const allowedStatuses = ["new", "read", "replied", "archived"];

const createContactValidation = [
  body("fullName")
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Full name must be between 2 and 120 characters"),
  body("email")
    .trim()
    .isLength({ max: 180 })
    .withMessage("Email is too long")
    .isEmail()
    .withMessage("Valid email is required"),
  body("subject")
    .trim()
    .isLength({ min: 2, max: 180 })
    .withMessage("Subject must be between 2 and 180 characters"),
  body("message")
    .trim()
    .isLength({ min: 8, max: 3000 })
    .withMessage("Message must be between 8 and 3000 characters"),
  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 40 })
    .withMessage("Phone number is too long"),
  body("company")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 120 })
    .withMessage("Company name is too long"),
];

const updateContactStatusValidation = [
  body("status").isIn(allowedStatuses).withMessage("Invalid contact message status"),
];

module.exports = {
  createContactValidation,
  updateContactStatusValidation,
};
