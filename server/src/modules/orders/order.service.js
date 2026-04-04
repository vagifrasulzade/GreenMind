const Cart = require("../../models/Cart");
const Order = require("../../models/Order");
const Tracking = require("../../models/Tracking");
const Notification = require("../../models/Notification");
const Product = require("../../models/Product");
const mongoose = require("mongoose");
const generateTrackingNumber = require("../../utils/generateTrackingNumber");
const ApiError = require("../../utils/ApiError");
const { formatBaseCurrency } = require("../../utils/currency");
const {
  createAdminNotification,
  createLowStockAdminNotification,
} = require("../notifications/admin-notification.helper");

const resolveVariant = (product, cartItem) => {
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  if (!variants.length) return null;

  const byId = cartItem?.variantId
    ? variants.find((variant) => String(variant?._id || "") === String(cartItem.variantId || ""))
    : null;
  if (byId) return byId;

  const bySize = cartItem?.size
    ? variants.find((variant) => String(variant?.size || "") === String(cartItem.size || ""))
    : null;
  if (bySize) return bySize;

  return variants.find((variant) => variant?.isDefault) || variants[0] || null;
};

const sumVariantStock = (product) => {
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  if (!variants.length) return Math.max(0, Number(product?.stock || 0));
  return variants.reduce((sum, variant) => sum + Math.max(0, Number(variant?.stock || 0)), 0);
};

const assertStockForOrderItem = (available, requested) => {
  if (available <= 0) {
    throw new ApiError(409, "Product is out of stock");
  }

  if (requested > available) {
    throw new ApiError(409, "Requested quantity exceeds available stock");
  }
};

const createOrder = async (userId, payload) => {
  const { shippingAddress, paymentMethod = "cod" } = payload;
  const lowStockAlerts = [];
  let createdOrder = null;
  const session = await mongoose.startSession();

  const executeOrderFlow = async (activeSession = null) => {
    const cartQuery = Cart.findOne({ user: userId }).populate("items.product");
    if (activeSession) {
      cartQuery.session(activeSession);
    }

    const cart = await cartQuery;
    if (!cart || !cart.items.length) throw new ApiError(400, "Cart is empty");

    const orderItems = [];

    for (const cartItem of cart.items) {
      const productId = cartItem?.product?._id || cartItem?.product;
      if (!productId) {
        throw new ApiError(400, "Cart item is missing product reference");
      }

      const productQuery = Product.findById(productId);
      if (activeSession) {
        productQuery.session(activeSession);
      }

      const product = await productQuery;
      if (!product) {
        throw new ApiError(404, "Product in cart was not found");
      }

      const variant = resolveVariant(product, cartItem);
      const requestedQty = Math.max(1, Number(cartItem?.quantity || 1));

      if (!variant) {
        const available = Math.max(0, Number(product.stock || 0));
        assertStockForOrderItem(available, requestedQty);
        product.stock = Math.max(0, available - requestedQty);
      } else {
        const available = Math.max(0, Number(variant.stock || 0));
        assertStockForOrderItem(available, requestedQty);
        variant.stock = Math.max(0, available - requestedQty);
        variant.isActive = variant.stock > 0 && variant.isActive !== false;
        product.stock = sumVariantStock(product);
      }

      const currentStock = Math.max(0, Number(product.stock || 0));
      if (currentStock === 0) {
        product.isActive = false;
      }

      await product.save(activeSession ? { session: activeSession } : undefined);

      const lowStockThreshold = Math.max(0, Number(product.lowStockThreshold || 15));
      if (currentStock <= lowStockThreshold) {
        lowStockAlerts.push({
          productId: product._id,
          productName: product.name,
          stock: currentStock,
          threshold: lowStockThreshold,
        });
      }

      orderItems.push({
        product: product._id,
        variantId: variant?._id ? String(variant._id) : String(cartItem?.variantId || ""),
        size: String(variant?.size || cartItem?.size || ""),
        sku: String(variant?.sku || cartItem?.sku || ""),
        name: product.name,
        image: product.images?.[0] || "",
        price: Number(cartItem?.unitPrice || variant?.price || product.price || 0),
        quantity: requestedQty,
      });
    }

    const subtotal = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const shippingFee = subtotal > 200 ? 0 : 16;
    const discount = cart.coupon === "GREEN10" ? subtotal * 0.1 : 0;
    const total = subtotal + shippingFee - discount;
    const trackingNumber = generateTrackingNumber();

    const created = await Order.create(
      [
        {
          user: userId,
          items: orderItems,
          shippingAddress,
          paymentMethod,
          subtotal,
          shippingFee,
          discount,
          total,
          status: "processing",
          trackingNumber,
        },
      ],
      activeSession ? { session: activeSession } : undefined
    );
    createdOrder = created[0];

    await Tracking.create(
      [
        {
          order: createdOrder._id,
          trackingNumber,
          timeline: [{ status: "processing", note: "Order placed", location: "Warehouse" }],
        },
      ],
      activeSession ? { session: activeSession } : undefined
    );

    await Notification.insertMany(
      [
        {
          user: userId,
          recipientRole: "user",
          target: "user",
          type: "order",
          title: "Order placed",
          message: `Your order ${createdOrder._id} has been placed successfully.`,
          read: false,
          isRead: false,
          relatedEntityId: createdOrder._id,
          relatedEntityType: "order",
          targetPath: `/orders/${createdOrder._id}`,
        },
        {
          type: "order",
          recipientRole: "admin",
          target: "admin",
          title: "New order received",
          message: `Order ${createdOrder._id} was placed. Total: ${formatBaseCurrency(createdOrder.total)}.`,
          read: false,
          isRead: false,
          relatedEntityId: createdOrder._id,
          relatedEntityType: "order",
          targetPath: `/admin/orders/${createdOrder._id}`,
        },
        {
          type: "pending_action",
          recipientRole: "admin",
          target: "admin",
          title: "Pending shipment action",
          message: `Order ${createdOrder._id} is waiting for fulfillment and shipment preparation.`,
          read: false,
          isRead: false,
          relatedEntityId: createdOrder._id,
          relatedEntityType: "shipment",
          targetPath: `/admin/orders/${createdOrder._id}`,
        },
      ],
      activeSession ? { session: activeSession } : undefined
    );

    cart.items = [];
    cart.coupon = "";
    await cart.save(activeSession ? { session: activeSession } : undefined);
  };

  try {
    try {
      await session.withTransaction(async () => {
        await executeOrderFlow(session);
      });
    } catch (error) {
      const message = String(error?.message || "").toLowerCase();
      const transactionUnsupported =
        message.includes("transaction numbers are only allowed") ||
        message.includes("replica set") ||
        message.includes("transactions are not supported");

      if (!transactionUnsupported) {
        throw error;
      }

      lowStockAlerts.length = 0;
      createdOrder = null;
      await executeOrderFlow(null);
    }
  } finally {
    await session.endSession();
  }

  await Promise.all(
    lowStockAlerts.map((item) =>
      createLowStockAdminNotification({
        productId: item.productId,
        productName: item.productName,
        stock: item.stock,
        threshold: item.threshold,
      })
    )
  );

  return createdOrder;
};

const getMyOrders = async (userId) => Order.find({ user: userId }).sort({ createdAt: -1 });

const getOrderById = async (userId, orderId, isAdmin = false) => {
  const isObjectId = mongoose.Types.ObjectId.isValid(orderId);
  if (!isAdmin && !isObjectId) {
    throw new ApiError(404, "Order not found");
  }

  const filter = isAdmin
    ? isObjectId
      ? { _id: orderId }
      : { trackingNumber: orderId }
    : { _id: orderId, user: userId };

  const order = await Order.findOne(filter).populate("items.product");
  if (!order) throw new ApiError(404, "Order not found");

  const tracking = await Tracking.findOne({ order: order._id }).lean();
  const plain = order.toObject();
  return {
    ...plain,
    tracking: tracking || null,
  };
};

const updateOrderStatus = async (orderId, { status, trackingNumber }) => {
  const order = await Order.findByIdAndUpdate(orderId, { status, trackingNumber }, { new: true });
  if (!order) throw new ApiError(404, "Order not found");

  await Tracking.findOneAndUpdate(
    { order: order._id },
    {
      trackingNumber: trackingNumber || order.trackingNumber,
      $push: { timeline: { status, note: `Order marked as ${status}`, location: "Transit" } },
    },
    { new: true, upsert: true }
  );

  await Notification.insertMany([
    {
      user: order.user,
      recipientRole: "user",
      target: "user",
      type: "order",
      title: `Order ${status}`,
      message: `Your order ${order._id} is now ${status}.`,
      read: false,
      isRead: false,
      relatedEntityId: order._id,
      relatedEntityType: "order",
      targetPath: `/orders/${order._id}`,
    },
    {
      recipientRole: "admin",
      target: "admin",
      type: "order",
      title: `Order status updated`,
      message: `Order ${order._id} was marked as ${status}.`,
      read: false,
      isRead: false,
      relatedEntityId: order._id,
      relatedEntityType: "order",
      targetPath: `/admin/orders/${order._id}`,
    },
  ]);

  if (["processing", "paid", "pending"].includes(String(status))) {
    await createAdminNotification({
      type: "shipment",
      title: "Pending shipment action",
      message: `Order ${order._id} requires shipment handling (${status}).`,
      relatedEntityId: order._id,
      relatedEntityType: "shipment",
      targetPath: `/admin/orders/${order._id}`,
    });
  }

  return order;
};

const deleteOrderById = async (orderId) => {
  const order = await Order.findByIdAndDelete(orderId);
  if (!order) throw new ApiError(404, "Order not found");

  await Tracking.deleteMany({ order: order._id });

  return { deletedOrderId: String(order._id) };
};

module.exports = { createOrder, getMyOrders, getOrderById, updateOrderStatus, deleteOrderById };
