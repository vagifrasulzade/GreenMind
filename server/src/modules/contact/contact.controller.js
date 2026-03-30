const asyncHandler = require("../../utils/asyncHandler");
const service = require("./contact.service");

const create = asyncHandler(async (req, res) => {
  const data = await service.createContactMessage(req.body || {});
  res.status(201).json({
    message: "Message sent successfully",
    item: data,
  });
});

const listAdmin = asyncHandler(async (req, res) => {
  const data = await service.listContactMessages(req.query || {});
  res.json(data);
});

const byIdAdmin = asyncHandler(async (req, res) => {
  const data = await service.getContactMessageById(req.params.id);
  res.json(data);
});

const patchStatusAdmin = asyncHandler(async (req, res) => {
  const data = await service.updateContactMessageStatus(req.params.id, req.body?.status);
  res.json(data);
});

const removeAdmin = asyncHandler(async (req, res) => {
  await service.deleteContactMessage(req.params.id);
  res.json({ message: "Contact message deleted" });
});

module.exports = {
  create,
  listAdmin,
  byIdAdmin,
  patchStatusAdmin,
  removeAdmin,
};
