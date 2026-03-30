const asyncHandler = require("../../utils/asyncHandler");
const service = require("./product.service");

const list = asyncHandler(async (req, res) => {
  const data = await service.listProducts(req.query);
  res.json(data);
});

const bestSelling = asyncHandler(async (req, res) => {
  const data = await service.getBestSelling(req.query);
  res.json(data);
});

const byIdentifier = asyncHandler(async (req, res) => {
  const data = await service.getByIdentifier(req.params.slug);
  res.json(data);
});

const reviewsByIdentifier = asyncHandler(async (req, res) => {
  const data = await service.listReviewsByIdentifier(req.params.slug);
  res.json(data);
});

const createReview = asyncHandler(async (req, res) => {
  const data = await service.createReviewForProduct(req.params.id, {
    ...req.body,
    userId: req.user?._id || null,
  });
  res.status(201).json(data);
});

const create = asyncHandler(async (req, res) => {
  const data = await service.createProduct(req.body);
  res.status(201).json(data);
});

const update = asyncHandler(async (req, res) => {
  const data = await service.updateProduct(req.params.id, req.body);
  res.json(data);
});

const remove = asyncHandler(async (req, res) => {
  await service.deleteProduct(req.params.id);
  res.json({ message: "Product deleted" });
});

module.exports = { list, bestSelling, byIdentifier, reviewsByIdentifier, createReview, create, update, remove };
