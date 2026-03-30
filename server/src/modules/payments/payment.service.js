const SavedCard = require("../../models/SavedCard");
const ApiError = require("../../utils/ApiError");

const detectBrand = (cardNumber) => {
  const n = String(cardNumber || "");
  if (/^4/.test(n)) return "visa";
  // MasterCard ranges: 51-55 and 2221-2720
  if (/^(5[1-5])/.test(n) || /^(222[1-9]|22[3-9]\d|2[3-6]\d\d|27[01]\d|2720)/.test(n)) return "mastercard";
  if (/^(34|37)/.test(n)) return "amex";
  if (/^(6011|65|64[4-9])/.test(n)) return "discover";
  return "card";
};

const toLast4 = (cardNumber) => String(cardNumber).slice(-4);

const listCards = async (userId) => {
  return SavedCard.find({ user: userId })
    .sort({ isDefault: -1, createdAt: -1 })
    .lean();
};

const createCard = async (userId, payload) => {
  const { cardholderName, cardNumber, expMonth, expYear, isDefault: requestedDefault } = payload;

  const last4 = toLast4(cardNumber);
  if (!last4 || last4.length !== 4) throw new ApiError(400, "Invalid card number");

  const brand = detectBrand(cardNumber);

  const existingCount = await SavedCard.countDocuments({ user: userId });
  const hasExisting = existingCount > 0;

  const willBeDefault = Boolean(requestedDefault) || !hasExisting;

  if (willBeDefault) {
    await SavedCard.updateMany({ user: userId }, { $set: { isDefault: false } });
  }

  const created = await SavedCard.create({
    user: userId,
    cardholderName,
    brand,
    last4,
    expMonth,
    expYear,
    isDefault: willBeDefault,
  });

  return created.toObject ? created.toObject() : created;
};

const setDefaultCard = async (userId, cardId) => {
  const card = await SavedCard.findOne({ _id: cardId, user: userId });
  if (!card) throw new ApiError(404, "Card not found");

  await SavedCard.updateMany({ user: userId }, { $set: { isDefault: false } });
  card.isDefault = true;
  await card.save();

  return card.toObject ? card.toObject() : card;
};

const deleteCard = async (userId, cardId) => {
  const card = await SavedCard.findOne({ _id: cardId, user: userId });
  if (!card) throw new ApiError(404, "Card not found");

  const deletedId = String(card._id);
  const wasDefault = Boolean(card.isDefault);

  await SavedCard.deleteOne({ _id: cardId, user: userId });

  if (wasDefault) {
    const next = await SavedCard.findOne({ user: userId }).sort({ createdAt: -1 });
    if (next) {
      next.isDefault = true;
      await next.save();
    }
  }

  return { deletedCardId: deletedId };
};

module.exports = { listCards, createCard, setDefaultCard, deleteCard };

