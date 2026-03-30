const User = require("../models/User");
const hashPassword = require("../utils/hashPassword");
const env = require("../config/env");

const ensureAdminUser = async () => {
  if (!env.autoProvisionAdmin) return;

  const email = String(env.defaultAdminEmail || "").trim().toLowerCase();
  if (!email) return;

  const passwordHash = await hashPassword(env.defaultAdminPassword || "");
  const existing = await User.findOne({ email });

  if (!existing) {
    await User.create({
      name: env.defaultAdminName || "GreenMind Admin",
      email,
      password: passwordHash,
      role: "admin",
    });
    console.log(`[bootstrap] Admin user created: ${email}`);
    return;
  }

  let changed = false;
  if (existing.role !== "admin") {
    existing.role = "admin";
    changed = true;
  }

  if (env.forceAdminPassword) {
    existing.password = passwordHash;
    changed = true;
  }

  if (changed) {
    await existing.save();
    console.log(`[bootstrap] Admin user updated: ${email}`);
  }
};

module.exports = ensureAdminUser;
