const express = require("express");
const { protect } = require("../../middlewares/auth.middleware");
const controller = require("./user.controller");
const { validateBody } = require("../../utils/validateZod");
const {
  profileUpdateSchema,
  passwordChangeSchema,
  preferencesSchema,
  addressBodySchema,
  deleteAccountSchema,
} = require("./user.zod");

const router = express.Router();

router.get("/currency/rates", controller.getCurrencyRates);

router.use(protect);

router.get("/profile", controller.profile);
router.patch("/profile", validateBody(profileUpdateSchema), controller.updateProfile);
router.patch("/password", validateBody(passwordChangeSchema), controller.changePassword);
router.patch("/preferences", validateBody(preferencesSchema), controller.updatePreferences);
router.delete("/account", validateBody(deleteAccountSchema), controller.deleteAccount);

router.get("/addresses", controller.listAddresses);
router.post("/addresses", validateBody(addressBodySchema), controller.createAddress);
router.patch("/addresses/:addressId", validateBody(addressBodySchema.partial()), controller.patchAddress);
router.delete("/addresses/:addressId", controller.removeAddress);

module.exports = router;
