const asyncHandler = require("../../utils/asyncHandler");
const service = require("./user.service");

const profile = asyncHandler(async (req, res) => {
  const user = await service.getProfile(req.user);
  res.json(user);
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await service.updateProfile(req.user._id, req.body);
  res.json(user);
});

const changePassword = asyncHandler(async (req, res) => {
  await service.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  res.json({ message: "Password updated" });
});

const updatePreferences = asyncHandler(async (req, res) => {
  const user = await service.updatePreferences(req.user._id, req.body);
  res.json(user);
});

const getCurrencyRates = asyncHandler(async (_req, res) => {
  const data = await service.getCurrencyRates();
  res.json(data);
});

const deleteAccount = asyncHandler(async (req, res) => {
  await service.deleteAccount(req.user._id);
  res.clearCookie("token", { httpOnly: true, sameSite: "lax", secure: false });
  res.json({ message: "Account deleted" });
});

const listAddresses = asyncHandler(async (req, res) => {
  const data = await service.listAddresses(req.user._id);
  res.json(data);
});

const createAddress = asyncHandler(async (req, res) => {
  const created = await service.addAddress(req.user._id, req.body);
  res.status(201).json(created);
});

const patchAddress = asyncHandler(async (req, res) => {
  const updated = await service.updateAddress(req.user._id, req.params.addressId, req.body);
  res.json(updated);
});

const removeAddress = asyncHandler(async (req, res) => {
  await service.deleteAddress(req.user._id, req.params.addressId);
  res.json({ ok: true });
});

module.exports = {
  profile,
  updateProfile,
  changePassword,
  updatePreferences,
  getCurrencyRates,
  deleteAccount,
  listAddresses,
  createAddress,
  patchAddress,
  removeAddress,
};
