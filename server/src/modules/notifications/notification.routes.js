const express = require("express");
const { protect, adminOnly } = require("../../middlewares/auth.middleware");
const controller = require("./notification.controller");

const router = express.Router();

router.get("/", protect, controller.listMine);
router.patch("/read-all", protect, controller.markAllRead);
router.patch("/:id/read", protect, controller.markRead);
router.delete("/:id", protect, controller.removeOne);
router.post("/broadcast", protect, adminOnly, controller.broadcast);

module.exports = router;
