const ApiError = require("../utils/ApiError");

const adminOnly = (req, _res, next) => {
  if (req.user?.role !== "admin") {
    return next(new ApiError(403, "Admin access required"));
  }
  next();
};

module.exports = adminOnly;
