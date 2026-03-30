const app = require("./app");
const env = require("./config/env");
const connectDb = require("./config/db");
const ensureAdminUser = require("./bootstrap/ensureAdminUser");

connectDb()
  .then(async () => {
    await ensureAdminUser();
    app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port}`);
      console.log(`API docs (Swagger): http://localhost:${env.port}/api/docs`);
    });
  })
  .catch((error) => {
    console.error("Failed to connect database:", error.message);
    process.exit(1);
  });
