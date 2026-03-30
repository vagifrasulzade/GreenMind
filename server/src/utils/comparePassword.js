const bcrypt = require("bcryptjs");

const comparePassword = async (raw, hash) => bcrypt.compare(raw, hash);

module.exports = comparePassword;
