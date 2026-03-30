const express = require("express");
const morgan = require("morgan");
const swaggerUi = require("swagger-ui-express");
const corsConfig = require("./config/cors");
const cookieConfig = require("./config/cookie");
const { swaggerSpec } = require("./config/swagger");
const routes = require("./routes");
const notFound = require("./middlewares/notFound.middleware");
const errorHandler = require("./middlewares/error.middleware");

const app = express();

app.use(corsConfig);
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieConfig);

/** OpenAPI docs — mount before `/api` router so `/api/docs` is not swallowed by route modules */
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: "GreenMind API Docs" }));
app.get("/api/docs.json", (_req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
