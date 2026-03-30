const asyncHandler = require("../../utils/asyncHandler");
const service = require("./order.service");

const create = asyncHandler(async (req, res) => {
  const order = await service.createOrder(req.user._id, req.body);
  res.status(201).json(order);
});

const listMy = asyncHandler(async (req, res) => {
  const orders = await service.getMyOrders(req.user._id);
  res.json(orders);
});

const byId = asyncHandler(async (req, res) => {
  const order = await service.getOrderById(req.user._id, req.params.id, req.user.role === "admin");
  res.json(order);
});

const updateStatus = asyncHandler(async (req, res) => {
  const order = await service.updateOrderStatus(req.params.id, req.body);
  res.json(order);
});

const remove = asyncHandler(async (req, res) => {
  const result = await service.deleteOrderById(req.params.id);
  res.json({ message: "Order deleted", ...result });
});

module.exports = { create, listMy, byId, updateStatus, remove };
