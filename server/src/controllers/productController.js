const productService = require("../modules/products/product.service");

const list = async (req, res, next) => {
  try {
    const data = await productService.listProducts(req.query || {});
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const bestSelling = async (req, res, next) => {
  try {
    const data = await productService.getBestSelling(req.query || {});
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const byIdentifier = async (req, res, next) => {
  try {
    const data = await productService.getByIdentifier(req.params.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const reviewsByIdentifier = async (req, res, next) => {
  try {
    const data = await productService.listReviewsByIdentifier(req.params.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const createReview = async (req, res, next) => {
  try {
    const data = await productService.createReviewForProduct(req.params.id, {
      ...req.body,
      userId: req.user?._id || null,
    });
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const data = await productService.createProduct(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await productService.updateProduct(req.params.id, req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await productService.deleteProduct(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  list,
  bestSelling,
  byIdentifier,
  reviewsByIdentifier,
  createReview,
  create,
  update,
  remove,
};
