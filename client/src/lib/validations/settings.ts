import { z } from "zod";

export const settingsPreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  currency: z.enum(["USD", "TRY", "AZN", "RUB"]),
  emailNotifications: z.boolean(),
  marketingEmails: z.boolean(),
  orderUpdates: z.boolean(),
});

export type SettingsPreferencesInput = z.infer<typeof settingsPreferencesSchema>;

export const deleteAccountSchema = z.object({
  confirmation: z
    .string()
    .trim()
    .refine((v) => v === "DELETE", { message: "Type DELETE to confirm" }),
});

export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
