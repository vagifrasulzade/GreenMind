const ContactMessage = require("../../models/ContactMessage");
const ApiError = require("../../utils/ApiError");
const { createAdminNotification } = require("../notifications/admin-notification.helper");

const allowedStatuses = new Set(["new", "read", "replied", "archived"]);

const createContactMessage = async (payload = {}) => {
  const fullName = String(payload.fullName || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const subject = String(payload.subject || "").trim();
  const message = String(payload.message || "").trim();
  const phone = String(payload.phone || "").trim();
  const company = String(payload.company || "").trim();

  const contact = await ContactMessage.create({
    fullName,
    email,
    subject,
    message,
    phone,
    company,
    status: "new",
  });

  await createAdminNotification({
    type: "contact",
    title: `New contact message from ${fullName}`,
    message: `${subject} (${email})`,
    relatedEntityType: "contact",
    relatedEntityId: contact._id,
    targetPath: "/admin/contact",
  });

  return contact;
};

const listContactMessages = async (query = {}) => {
  const q = String(query.q || "").trim();
  const status = String(query.status || "").trim();
  const limit = Math.min(Math.max(Number(query.limit || 100), 1), 300);

  const filter = {};
  if (status && allowedStatuses.has(status)) {
    filter.status = status;
  }
  if (q) {
    filter.$or = [
      { fullName: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { subject: { $regex: q, $options: "i" } },
      { message: { $regex: q, $options: "i" } },
      { company: { $regex: q, $options: "i" } },
      { phone: { $regex: q, $options: "i" } },
    ];
  }

  return ContactMessage.find(filter).sort({ createdAt: -1 }).limit(limit);
};

const getContactMessageById = async (id) => {
  const message = await ContactMessage.findById(id);
  if (!message) throw new ApiError(404, "Contact message not found");
  return message;
};

const updateContactMessageStatus = async (id, status) => {
  if (!allowedStatuses.has(String(status || ""))) {
    throw new ApiError(400, "Invalid status");
  }

  const updated = await ContactMessage.findByIdAndUpdate(id, { status }, { new: true });
  if (!updated) throw new ApiError(404, "Contact message not found");
  return updated;
};

const deleteContactMessage = async (id) => {
  const deleted = await ContactMessage.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, "Contact message not found");
  return deleted;
};

module.exports = {
  createContactMessage,
  listContactMessages,
  getContactMessageById,
  updateContactMessageStatus,
  deleteContactMessage,
};
