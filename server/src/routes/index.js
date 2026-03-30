const express = require("express");
const authRoutes = require("../modules/auth/auth.routes");
const userRoutes = require("../modules/users/user.routes");
const productRoutes = require("./productRoutes");
const inventoryRoutes = require("./inventoryRoutes");
const categoryRoutes = require("../modules/categories/category.routes");
const cartRoutes = require("../modules/cart/cart.routes");
const orderRoutes = require("../modules/orders/order.routes");
const blogRoutes = require("../modules/blog/blog.routes");
const contactRoutes = require("../modules/contact/contact.routes");
const trackingRoutes = require("../modules/tracking/tracking.routes");
const notificationRoutes = require("../modules/notifications/notification.routes");
const wishlistRoutes = require("../modules/wishlist/wishlist.routes");
const paymentRoutes = require("../modules/payments/payment.routes");
const adminRoutes = require("../modules/admin/admin.routes");
const healthRoutes = require("./health.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/products", productRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/categories", categoryRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/blog", blogRoutes);
router.use("/contact", contactRoutes);
router.use("/tracking", trackingRoutes);
router.use("/notifications", notificationRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/payments", paymentRoutes);
router.use("/admin", adminRoutes);

router.use("/health", healthRoutes);

module.exports = router;
