const hashPassword = require("../utils/hashPassword");

const usersSeed = async (User) => {
  await User.deleteMany({});
  const adminPassword = await hashPassword("!adminGreenmind2026");
  return User.insertMany([
    {
      name: "Admin",
      email: "admin@greenmind.com",
      password: adminPassword,
      role: "admin",
    },
    {
      name: "Jane Green",
      email: "jane@greenshop.com",
      password: await hashPassword("User123!"),
      role: "user",
    },
  ]);
};

module.exports = usersSeed;
