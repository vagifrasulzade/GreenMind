const { validationResult } = require("express-validator");
const ApiError = require("../utils/ApiError");

const validate = (req, _res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return next(new ApiError(400, result.array().map((x) => x.msg).join(", ")));
  }
  next();
};

module.exports = validate;
