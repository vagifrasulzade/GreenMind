const asyncHandler = require("../../utils/asyncHandler");
const service = require("./category.service");

const list = asyncHandler(async (_req, res) => {
  const data = await service.listCategories();
  res.json(data);
});

const create = asyncHandler(async (req, res) => {
  const data = await service.createCategory(req.body);
  res.status(201).json(data);
});

const update = asyncHandler(async (req, res) => {
  const data = await service.updateCategory(req.params.id, req.body);
  res.json(data);
});

const remove = asyncHandler(async (req, res) => {
  await service.deleteCategory(req.params.id);
  res.json({ message: "Category deleted" });
});

const removeEmpty = asyncHandler(async (_req, res) => {
  const result = await service.deleteEmptyCategories();
  res.json({
    message: "Empty categories cleanup completed",
    ...result,
  });
});

module.exports = { list, create, update, remove, removeEmpty };
