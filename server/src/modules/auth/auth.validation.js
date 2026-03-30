const { body } = require("express-validator");

const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 chars"),
];

const loginValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

const forgotPasswordValidation = [body("email").isEmail().withMessage("Valid email is required")];

const resetPasswordValidation = [
  body("token").notEmpty().withMessage("Token is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 chars"),
];

const oauthSyncValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("name").optional().isString(),
  body("avatarUrl").optional().isString(),
  body("provider").isIn(["google", "github"]).withMessage("Provider must be google or github"),
  body("providerAccountId").optional().isString(),
];

module.exports = {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  oauthSyncValidation,
};
