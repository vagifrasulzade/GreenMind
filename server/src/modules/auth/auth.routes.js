const express = require("express");
const { protect } = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const controller = require("./auth.controller");
const {
  registerValidation,
  loginValidation,
  oauthSyncValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
} = require("./auth.validation");

const router = express.Router();

router.post("/register", registerValidation, validate, controller.register);
router.post("/login", loginValidation, validate, controller.login);
router.post("/oauth-sync", oauthSyncValidation, validate, controller.oauthSync);
router.post("/logout", controller.logout);
router.get("/me", protect, controller.me);
router.post("/forgot-password", forgotPasswordValidation, validate, controller.forgotPassword);
router.post("/reset-password", resetPasswordValidation, validate, controller.resetPassword);

module.exports = router;
