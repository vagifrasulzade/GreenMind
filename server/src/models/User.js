const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home" },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    country: { type: String, required: true },
    state: { type: String, default: "" },
    city: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String, default: "" },
    zip: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, default: "" },
    provider: { type: String, enum: ["credentials", "google", "github"], default: "credentials" },
    providerAccountId: { type: String, default: "" },
    authProviders: {
      type: [
        {
          provider: { type: String, enum: ["credentials", "google", "github"], required: true },
          providerAccountId: { type: String, default: "" },
        },
      ],
      default: [{ provider: "credentials", providerAccountId: "" }],
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    avatarUrl: { type: String, default: "" },
    phone: { type: String, default: "" },
    bio: { type: String, default: "" },
    dateOfBirth: { type: Date, default: null },
    country: { type: String, default: "" },
    city: { type: String, default: "" },
    address: { type: String, default: "" },
    preferences: {
      theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
      currency: { type: String, enum: ["USD", "TRY", "AZN", "RUB"], default: "USD" },
      emailNotifications: { type: Boolean, default: true },
      marketingEmails: { type: Boolean, default: false },
      orderUpdates: { type: Boolean, default: true },
    },
    /** Legacy flat addresses; prefer savedAddresses for account UI. */
    addresses: [{ label: String, street: String, city: String, zip: String, country: String }],
    savedAddresses: [addressSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
