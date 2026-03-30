const Notification = require("../../models/Notification");

const buildEntityId = (value) => {
  if (!value) return null;
  const raw = value._id || value.id || value;
  return String(raw);
};

const createAdminNotification = async ({
  type = "system",
  title,
  message,
  relatedEntityId = null,
  relatedEntityType = "system",
  targetPath = "",
  metadata = null,
}) => {
  return Notification.create({
    user: null,
    recipientRole: "admin",
    target: "admin",
    title: String(title || "System update").trim(),
    message: String(message || "").trim(),
    type,
    read: false,
    isRead: false,
    relatedEntityId: buildEntityId(relatedEntityId),
    relatedEntityType,
    targetPath: String(targetPath || "").trim(),
    metadata,
  });
};

const createLowStockAdminNotification = async ({ productId, productName, stock, threshold }) => {
  const safeProductId = buildEntityId(productId);
  if (!safeProductId) return null;

  const existingUnread = await Notification.findOne({
    recipientRole: "admin",
    type: "stock",
    relatedEntityId: safeProductId,
    relatedEntityType: "product",
    read: false,
  }).lean();

  if (existingUnread) return existingUnread;

  return createAdminNotification({
    type: "stock",
    title: "Low stock alert",
    message: `${productName} is low on stock (${stock} left, threshold ${threshold}).`,
    relatedEntityId: safeProductId,
    relatedEntityType: "product",
    targetPath: "/admin/inventory",
    metadata: {
      stock: Number(stock || 0),
      threshold: Number(threshold || 0),
    },
  });
};

module.exports = {
  createAdminNotification,
  createLowStockAdminNotification,
};
