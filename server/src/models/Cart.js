const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        variantId: { type: String, default: "" },
        size: { type: String, default: "" },
        sku: { type: String, default: "" },
        unitPrice: { type: Number, default: 0 },
        quantity: { type: Number, default: 1 },
      },
    ],
    coupon: { type: String, default: "" },
    mergeTokens: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Cart", cartSchema);
