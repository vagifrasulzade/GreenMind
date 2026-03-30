const Notification = require("../../models/Notification");
const User = require("../../models/User");

const listMine = async (userId) => Notification.find({ user: userId }).sort({ createdAt: -1 });

const markRead = async (userId, id) => {
  return Notification.findOneAndUpdate({ _id: id, user: userId }, { read: true }, { new: true });
};

const markAllRead = async (userId) => {
  await Notification.updateMany({ user: userId, read: false }, { $set: { read: true } });
  return { ok: true };
};

const removeOne = async (userId, id) => {
  await Notification.deleteOne({ _id: id, user: userId });
  return { ok: true };
};

const broadcast = async ({ title, message, type = "promo" }) => {
  const users = await User.find({}, "_id");
  const docs = users.map((u) => ({ user: u._id, title, message, type }));
  await Notification.insertMany(docs);
  return { count: docs.length };
};

module.exports = { listMine, markRead, markAllRead, removeOne, broadcast };
