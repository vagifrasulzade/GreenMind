const asyncHandler = require("../../utils/asyncHandler");
const service = require("./notification.service");

const listMine = asyncHandler(async (req, res) => {
  const notifications = await service.listMine(req.user._id);
  res.json(notifications);
});

const markRead = asyncHandler(async (req, res) => {
  const updated = await service.markRead(req.user._id, req.params.id);
  res.json(updated);
});

const markAllRead = asyncHandler(async (req, res) => {
  const result = await service.markAllRead(req.user._id);
  res.json(result);
});

const removeOne = asyncHandler(async (req, res) => {
  const result = await service.removeOne(req.user._id, req.params.id);
  res.json(result);
});

const broadcast = asyncHandler(async (req, res) => {
  const result = await service.broadcast(req.body);
  res.status(201).json(result);
});

module.exports = { listMine, markRead, markAllRead, removeOne, broadcast };
