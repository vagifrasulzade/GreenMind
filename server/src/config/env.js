require("dotenv").config();

const toBoolean = (value, fallback = false) => {
  if (value === undefined) return fallback;
  return String(value).toLowerCase() === "true";
};

const nodeEnv = process.env.NODE_ENV || "development";

const env = {
  nodeEnv,
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/greenmind",
  jwtSecret: process.env.JWT_SECRET || "super-secret-jwt-key",
  oauthSyncSecret: process.env.OAUTH_SYNC_SECRET || process.env.JWT_SECRET || "super-secret-jwt-key",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  defaultLocale: process.env.DEFAULT_LOCALE || "en",
  passwordResetExpiresMinutes: Number(process.env.PASSWORD_RESET_EXPIRES_MINUTES || 30),
  smtpHost: process.env.SMTP_HOST || "",
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: toBoolean(process.env.SMTP_SECURE, false),
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  emailFrom: process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@greenmind.com",
  defaultAdminName: process.env.DEFAULT_ADMIN_NAME || "GreenMind Admin",
  defaultAdminEmail: process.env.DEFAULT_ADMIN_EMAIL || "admin@greenmind.com",
  defaultAdminPassword: process.env.DEFAULT_ADMIN_PASSWORD || "!AdminGreenMind2026",
  autoProvisionAdmin: toBoolean(process.env.AUTO_PROVISION_ADMIN, nodeEnv !== "production"),
  forceAdminPassword: toBoolean(process.env.FORCE_ADMIN_PASSWORD, nodeEnv !== "production"),
};

module.exports = env;
