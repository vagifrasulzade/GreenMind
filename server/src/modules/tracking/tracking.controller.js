const asyncHandler = require("../../utils/asyncHandler");
const service = require("./tracking.service");

const byTrackingNumber = asyncHandler(async (req, res) => {
  const data = await service.getByTrackingNumber(req.params.trackingNumber);
  res.json(data);
});

module.exports = { byTrackingNumber };
