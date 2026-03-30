const asyncHandler = require("../../utils/asyncHandler");
const service = require("./payment.service");

const listCards = asyncHandler(async (req, res) => {
  const cards = await service.listCards(req.user._id);
  res.json(cards);
});

const createCard = asyncHandler(async (req, res) => {
  const created = await service.createCard(req.user._id, req.body);
  res.status(201).json(created);
});

const setDefault = asyncHandler(async (req, res) => {
  const updated = await service.setDefaultCard(req.user._id, req.params.id);
  res.json(updated);
});

const removeCard = asyncHandler(async (req, res) => {
  const result = await service.deleteCard(req.user._id, req.params.id);
  res.json(result);
});

module.exports = { listCards, createCard, setDefault, removeCard };

