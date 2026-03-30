const User = require("../../models/User");
const ApiError = require("../../utils/ApiError");
const hashPassword = require("../../utils/hashPassword");
const comparePassword = require("../../utils/comparePassword");
const { getExchangeRates } = require("../../utils/currency");

const defaultPreferences = () => ({
  theme: "system",
  currency: "USD",
  emailNotifications: true,
  marketingEmails: false,
  orderUpdates: true,
});

const getProfile = async (user) => {
  const fresh = await User.findById(user._id).select("-password").lean();
  return fresh;
};

const updateProfile = async (userId, data) => {
  const email = String(data.email || "").trim().toLowerCase();
  const dup = await User.findOne({ email, _id: { $ne: userId } });
  if (dup) throw new ApiError(400, "Email already in use");

  let parsedDateOfBirth = null;
  if (data.dateOfBirth) {
    const dob = new Date(`${data.dateOfBirth}T00:00:00.000Z`);
    if (Number.isNaN(dob.getTime())) throw new ApiError(400, "Invalid date of birth");
    parsedDateOfBirth = dob;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        name: String(data.name || "").trim(),
        email,
        phone: data.phone != null ? String(data.phone) : "",
        bio: data.bio != null ? String(data.bio) : "",
        avatarUrl: data.avatarUrl != null ? String(data.avatarUrl) : "",
        dateOfBirth: parsedDateOfBirth,
        country: data.country != null ? String(data.country) : "",
        city: data.city != null ? String(data.city) : "",
        address: data.address != null ? String(data.address) : "",
      },
    },
    { new: true, runValidators: true }
  ).select("-password");

  if (!user) throw new ApiError(404, "User not found");
  return user;
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  const ok = await comparePassword(currentPassword, user.password);
  if (!ok) throw new ApiError(400, "Current password is incorrect");
  user.password = await hashPassword(newPassword);
  await user.save();
  return { ok: true };
};

const updatePreferences = async (userId, prefs) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  if (!user.preferences) user.preferences = defaultPreferences();
  if (prefs.theme != null) user.preferences.theme = prefs.theme;
  if (prefs.currency != null) user.preferences.currency = prefs.currency;
  if (prefs.emailNotifications != null) user.preferences.emailNotifications = prefs.emailNotifications;
  if (prefs.marketingEmails != null) user.preferences.marketingEmails = prefs.marketingEmails;
  if (prefs.orderUpdates != null) user.preferences.orderUpdates = prefs.orderUpdates;
  await user.save();
  return user;
};

const getCurrencyRates = async () => getExchangeRates();

const deleteAccount = async (userId) => {
  const Order = require("../../models/Order");
  const Notification = require("../../models/Notification");
  const Wishlist = require("../../models/Wishlist");
  await Order.deleteMany({ user: userId });
  await Notification.deleteMany({ user: userId });
  await Wishlist.deleteOne({ user: userId });
  await User.findByIdAndDelete(userId);
  return { ok: true };
};

const listAddresses = async (userId) => {
  const u = await User.findById(userId).select("savedAddresses").lean();
  return u?.savedAddresses || [];
};

const addAddress = async (userId, payload) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  if (payload.isDefault) {
    user.savedAddresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  user.savedAddresses.push({
    label: payload.label,
    fullName: payload.fullName,
    phone: payload.phone,
    country: payload.country,
    state: payload.state || "",
    city: payload.city,
    line1: payload.line1,
    line2: payload.line2 || "",
    zip: payload.zip,
    isDefault: Boolean(payload.isDefault),
  });
  await user.save();
  const created = user.savedAddresses[user.savedAddresses.length - 1];
  return created;
};

const updateAddress = async (userId, addressId, payload) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  const addr = user.savedAddresses.id(addressId);
  if (!addr) throw new ApiError(404, "Address not found");
  if (payload.isDefault) {
    user.savedAddresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  if (payload.label != null) addr.label = payload.label;
  if (payload.fullName != null) addr.fullName = payload.fullName;
  if (payload.phone != null) addr.phone = payload.phone;
  if (payload.country != null) addr.country = payload.country;
  if (payload.state != null) addr.state = payload.state;
  if (payload.city != null) addr.city = payload.city;
  if (payload.line1 != null) addr.line1 = payload.line1;
  if (payload.line2 != null) addr.line2 = payload.line2;
  if (payload.zip != null) addr.zip = payload.zip;
  if (payload.isDefault != null) addr.isDefault = payload.isDefault;
  await user.save();
  return addr;
};

const deleteAddress = async (userId, addressId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  const addr = user.savedAddresses.id(addressId);
  if (!addr) throw new ApiError(404, "Address not found");
  addr.deleteOne();
  await user.save();
  return { ok: true };
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  updatePreferences,
  getCurrencyRates,
  deleteAccount,
  listAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
};
