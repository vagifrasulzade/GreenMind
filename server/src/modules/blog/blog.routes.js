const express = require("express");
const jwt = require("jsonwebtoken");

const { protect, adminOnly } = require("../../middlewares/auth.middleware");
const env = require("../../config/env");
const User = require("../../models/User");
const validate = require("../../middlewares/validate.middleware");
const controller = require("./blog.controller");
const { createBlogValidation, updateBlogValidation } = require("./blog.validation");

const router = express.Router();

// Optional auth allows admins to see draft entries on list/detail routes.
router.use(async (req, _res, next) => {
  const token = req.cookies?.token;
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id).select("-password");
    if (user) req.user = user;
  } catch {
    // Ignore optional auth failures for public routes.
  }

  return next();
});

router.get("/", controller.list);
router.get("/slug/:slug", controller.bySlug);
router.get("/:id", controller.byId);

router.post("/", protect, adminOnly, createBlogValidation, validate, controller.create);
router.put("/:id", protect, adminOnly, updateBlogValidation, validate, controller.update);
router.patch("/:id", protect, adminOnly, updateBlogValidation, validate, controller.update);
router.delete("/:id", protect, adminOnly, controller.remove);

module.exports = router;
