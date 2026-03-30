const express = require("express");
const { protect } = require("../../middlewares/auth.middleware");
const controller = require("./wishlist.controller");

const router = express.Router();
router.use(protect);

router.get("/", controller.list);
router.post("/toggle", controller.toggle);

module.exports = router;
