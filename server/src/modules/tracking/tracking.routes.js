const express = require("express");
const controller = require("./tracking.controller");

const router = express.Router();

router.get("/:trackingNumber", controller.byTrackingNumber);

module.exports = router;
