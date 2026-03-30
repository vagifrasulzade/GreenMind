const mongoose = require("mongoose");

const trackingSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    trackingNumber: { type: String, required: true, unique: true },
    timeline: [
      {
        status: String,
        note: String,
        location: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Tracking", trackingSchema);
