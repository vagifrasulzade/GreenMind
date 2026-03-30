module.exports = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Server error";
  if (statusCode >= 500) {
    console.error(err);
  }
  res.status(statusCode).json({ message });
};
