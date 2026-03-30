const mongoose = require("mongoose");

const savedCardSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cardholderName: { type: String, required: true, trim: true, maxlength: 80 },
    brand: { type: String, default: "card" },
    last4: { type: String, required: true, minlength: 4, maxlength: 4 },
    expMonth: { type: Number, required: true, min: 1, max: 12 },
    expYear: { type: Number, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SavedCard", savedCardSchema);

