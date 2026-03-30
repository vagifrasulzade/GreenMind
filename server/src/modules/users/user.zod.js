const { z } = require("zod");

const profileUpdateSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z.string().max(40).optional().or(z.literal("")),
  bio: z.string().max(500).optional().or(z.literal("")),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  country: z.string().max(80).optional().or(z.literal("")),
  city: z.string().max(80).optional().or(z.literal("")),
  address: z.string().max(200).optional().or(z.literal("")),
  avatarUrl: z.union([z.string().url(), z.literal("")]).optional(),
});

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

const preferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  currency: z.enum(["USD", "TRY", "AZN", "RUB"]).optional(),
  emailNotifications: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
  orderUpdates: z.boolean().optional(),
});

const addressBodySchema = z.object({
  label: z.string().min(1).max(40),
  fullName: z.string().min(1).max(120),
  phone: z.string().min(6).max(24),
  country: z.string().min(2).max(80),
  state: z.string().max(80).optional().or(z.literal("")),
  city: z.string().min(1).max(80),
  line1: z.string().min(1).max(200),
  line2: z.string().max(200).optional().or(z.literal("")),
  zip: z.string().min(2).max(24),
  isDefault: z.boolean().optional(),
});

const deleteAccountSchema = z.object({
  confirmation: z.literal("DELETE"),
});

module.exports = {
  profileUpdateSchema,
  passwordChangeSchema,
  preferencesSchema,
  addressBodySchema,
  deleteAccountSchema,
};
