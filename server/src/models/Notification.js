const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    recipientRole: { type: String, enum: ["admin", "user"], default: undefined, index: true },
    target: { type: String, enum: ["admin", "user", "all"], default: undefined, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["order", "promo", "system", "review", "stock", "user", "contact", "pending_action", "shipment"],
      default: "system",
    },
    read: { type: Boolean, default: false },
    isRead: { type: Boolean, default: false },
    relatedEntityId: { type: mongoose.Schema.Types.ObjectId, default: null },
    relatedEntityType: {
      type: String,
      enum: ["order", "product", "review", "user", "system", "contact", "shipment", "inventory"],
      default: "system",
    },
    targetPath: { type: String, default: "" },
    metadata: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

notificationSchema.pre("validate", function syncNotificationFields() {
  if (typeof this.recipientRole !== "string") {
    this.recipientRole = this.user ? "user" : "admin";
  }

  if (typeof this.target !== "string") {
    this.target = this.recipientRole;
  }

  if (this.isModified("read") && !this.isModified("isRead")) {
    this.isRead = this.read;
  } else if (!this.isModified("read") && this.isModified("isRead")) {
    this.read = this.isRead;
  } else {
    if (typeof this.read !== "boolean") this.read = Boolean(this.isRead);
    if (typeof this.isRead !== "boolean") this.isRead = Boolean(this.read);
  }
});

notificationSchema.index({ recipientRole: 1, read: 1, createdAt: -1 });
notificationSchema.index({ recipientRole: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
