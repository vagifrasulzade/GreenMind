const inventoryService = require("../services/inventoryService");

const listInventory = async (req, res, next) => {
  try {
    const data = await inventoryService.listInventory(req.query || {});
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const lowStock = async (req, res, next) => {
  try {
    const data = await inventoryService.listLowStock(req.query || {});
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const outOfStock = async (req, res, next) => {
  try {
    const data = await inventoryService.listOutOfStock(req.query || {});
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await inventoryService.getInventoryByProductId(req.params.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const patchInventory = async (req, res, next) => {
  try {
    const data = await inventoryService.updateProductInventory(req.params.id, req.body || {});
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const patchStock = async (req, res, next) => {
  try {
    const data = await inventoryService.updateProductInventory(req.params.id, { stock: req.body?.stock });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const patchVariantStock = async (req, res, next) => {
  try {
    const data = await inventoryService.updateVariantStock(req.params.id, req.params.variantId, req.body?.stock);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listInventory,
  lowStock,
  outOfStock,
  getById,
  patchInventory,
  patchStock,
  patchVariantStock,
};
