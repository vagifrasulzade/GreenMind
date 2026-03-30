const cors = require("cors");
const env = require("./env");

module.exports = cors({
  origin: env.clientUrl,
  credentials: true,
});
