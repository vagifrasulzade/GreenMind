const Tracking = require("../../models/Tracking");
const ApiError = require("../../utils/ApiError");

const getByTrackingNumber = async (trackingNumber) => {
  const tracking = await Tracking.findOne({ trackingNumber }).populate({
    path: "order",
    populate: { path: "items.product" },
  });
  if (!tracking) throw new ApiError(404, "Tracking not found");
  return tracking;
};

module.exports = { getByTrackingNumber };
