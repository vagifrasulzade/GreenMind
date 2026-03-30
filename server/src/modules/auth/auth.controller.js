const asyncHandler = require("../../utils/asyncHandler");
const authService = require("./auth.service");
const env = require("../../config/env");

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: false,
};

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  res.cookie("token", result.token, cookieOptions);
  res.status(201).json({ user: result.user });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res.cookie("token", result.token, cookieOptions);
  res.json({ user: result.user });
});

const oauthSync = asyncHandler(async (req, res) => {
  const syncKey = req.headers["x-oauth-sync-key"];
  if (!syncKey || syncKey !== env.oauthSyncSecret) {
    return res.status(401).json({ message: "Unauthorized OAuth sync" });
  }

  const result = await authService.oauthSync(req.body);
  res.cookie("token", result.token, cookieOptions);
  res.json({ user: result.user });
});

const logout = asyncHandler(async (_req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.me(req.user._id);
  res.json({ user });
});

const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  res.json({ message: "If your email exists, reset instructions were sent." });
});

const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  res.json({ message: "Password reset successful" });
});

module.exports = { register, login, oauthSync, logout, me, forgotPassword, resetPassword };
