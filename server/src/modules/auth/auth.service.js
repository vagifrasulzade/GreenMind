const User = require("../../models/User");
const generateToken = require("../../utils/generateToken");
const hashPassword = require("../../utils/hashPassword");
const comparePassword = require("../../utils/comparePassword");
const sendEmail = require("../../utils/sendEmail");
const ApiError = require("../../utils/ApiError");
const env = require("../../config/env");
const jwt = require("jsonwebtoken");
const { createAdminNotification } = require("../notifications/admin-notification.helper");

const defaultPreferences = () => ({
  theme: "system",
  emailNotifications: true,
  marketingEmails: false,
  orderUpdates: true,
});

const userDto = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl || null,
  phone: user.phone || null,
  bio: user.bio || null,
  dateOfBirth: user.dateOfBirth || null,
  country: user.country || null,
  city: user.city || null,
  address: user.address || null,
  preferences: user.preferences || defaultPreferences(),
});

const register = async ({ name, email, password, phone, country }) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const normalizedName = String(name || "").trim();
  const normalizedPhone = typeof phone === "string" ? phone.trim() : "";
  const normalizedCountry = typeof country === "string" ? country.trim() : "";

  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) throw new ApiError(400, "Email already exists");
  const hashed = await hashPassword(password);
  const user = await User.create({
    name: normalizedName,
    email: normalizedEmail,
    password: hashed,
    phone: normalizedPhone,
    country: normalizedCountry,
  });

  await createAdminNotification({
    type: "user",
    title: "New user registered",
    message: `${normalizedName || "A new user"} joined with ${normalizedEmail}.`,
    relatedEntityId: user._id,
    relatedEntityType: "user",
    targetPath: "/admin/customers",
  });

  const token = generateToken({ id: user._id, role: user.role });
  return { user: userDto(user), token };
};

const login = async ({ email, password }) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) throw new ApiError(401, "Invalid credentials");
  if (!user.password) throw new ApiError(401, "Use your social login provider for this account");
  const ok = await comparePassword(password, user.password);
  if (!ok) throw new ApiError(401, "Invalid credentials");
  const token = generateToken({ id: user._id, role: user.role });
  return { user: userDto(user), token };
};

const oauthSync = async ({ email, name, avatarUrl, provider, providerAccountId }) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const normalizedName = String(name || "").trim() || "User";
  const normalizedAvatar = typeof avatarUrl === "string" ? avatarUrl.trim() : "";
  const normalizedProvider = provider === "github" ? "github" : "google";
  const normalizedProviderAccountId = typeof providerAccountId === "string" ? providerAccountId.trim() : "";

  let user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: "",
      avatarUrl: normalizedAvatar,
      provider: normalizedProvider,
      providerAccountId: normalizedProviderAccountId,
      authProviders: [{ provider: normalizedProvider, providerAccountId: normalizedProviderAccountId }],
    });
  } else {
    const existing = Array.isArray(user.authProviders) ? user.authProviders : [];
    const hasProvider = existing.some(
      (p) => p?.provider === normalizedProvider && (normalizedProviderAccountId ? p?.providerAccountId === normalizedProviderAccountId : true)
    );

    if (!hasProvider) {
      existing.push({ provider: normalizedProvider, providerAccountId: normalizedProviderAccountId });
      user.authProviders = existing;
    }

    if (!user.provider || user.provider === "credentials") user.provider = normalizedProvider;
    if (!user.providerAccountId && normalizedProviderAccountId) user.providerAccountId = normalizedProviderAccountId;
    if (!user.name && normalizedName) user.name = normalizedName;
    if (!user.avatarUrl && normalizedAvatar) user.avatarUrl = normalizedAvatar;

    await user.save();
  }

  const token = generateToken({ id: user._id, role: user.role });
  return { user: userDto(user), token };
};

const me = async (userId) => {
  const user = await User.findById(userId).select("-password");
  if (!user) throw new ApiError(404, "User not found");
  return user;
};

const forgotPassword = async (email) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) return { ok: true };
  const expiresInMinutes = env.passwordResetExpiresMinutes || 30;
  const token = jwt.sign({ id: user._id, type: "reset" }, env.jwtSecret, { expiresIn: `${expiresInMinutes}m` });
  const resetUrl = `${env.clientUrl}/${env.defaultLocale}/reset-password?token=${encodeURIComponent(token)}`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #1f1f1f; line-height: 1.6;">
      <h2 style="margin: 0 0 12px;">Reset your GreenMind password</h2>
      <p style="margin: 0 0 16px;">Click the button below to set a new password.</p>
      <p style="margin: 0 0 16px;">
        <a href="${resetUrl}" style="display:inline-block;background:#1F6B57;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;">
          Reset Password
        </a>
      </p>
      <p style="margin: 0 0 8px;">This link will expire in ${expiresInMinutes} minutes.</p>
      <p style="margin: 0; color:#666;">If you didn't request this, you can safely ignore this email.</p>
    </div>
  `;
  await sendEmail({
    to: email,
    subject: "GreenMind Password Reset",
    html,
    text: `Reset your password using this link: ${resetUrl}`,
  });
  return { ok: true };
};

const resetPassword = async ({ token, password }) => {
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new ApiError(400, "Invalid or expired reset token");
  }
  if (payload.type !== "reset") throw new ApiError(400, "Invalid reset token");
  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(404, "User not found");
  user.password = await hashPassword(password);
  await user.save();
  return { ok: true };
};

module.exports = { register, login, oauthSync, me, forgotPassword, resetPassword };
