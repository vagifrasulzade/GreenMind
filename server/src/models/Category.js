const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    icon: { type: String, default: "" },
    description: { type: String, default: "" },
    status: { type: String, enum: ["active", "hidden"], default: "active" },
    featured: { type: Boolean, default: false },
    image: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
