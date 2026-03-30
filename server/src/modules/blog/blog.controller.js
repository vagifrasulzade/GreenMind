const asyncHandler = require("../../utils/asyncHandler");
const service = require("./blog.service");

const isAdminRequest = (req) => req.user?.role === "admin";

const list = asyncHandler(async (req, res) => {
  const data = await service.listBlogs({
    isAdmin: isAdminRequest(req),
    query: req.query || {},
  });
  res.json(data);
});

const byId = asyncHandler(async (req, res) => {
  const data = await service.getBlogById(req.params.id, { isAdmin: isAdminRequest(req) });
  res.json(data);
});

const bySlug = asyncHandler(async (req, res) => {
  const data = await service.getBlogBySlug(req.params.slug, { isAdmin: isAdminRequest(req) });
  res.json(data);
});

const create = asyncHandler(async (req, res) => {
  const data = await service.createBlog(req.body || {});
  res.status(201).json(data);
});

const update = asyncHandler(async (req, res) => {
  const data = await service.updateBlog(req.params.id, req.body || {});
  res.json(data);
});

const remove = asyncHandler(async (req, res) => {
  await service.deleteBlog(req.params.id);
  res.json({ message: "Blog post deleted" });
});

module.exports = {
  list,
  byId,
  bySlug,
  create,
  update,
  remove,
};
