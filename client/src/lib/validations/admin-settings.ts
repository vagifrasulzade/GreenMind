import { z } from "zod";

export const adminSettingsSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Please enter a valid email"),
  orderUpdates: z.boolean().default(true),
  stockAlerts: z.boolean().default(true),
  theme: z.enum(["light", "dark", "system"]).default("system"),
  currency: z.enum(["USD", "TRY", "AZN", "RUB"]).default("USD"),
});

export type AdminSettingsFormInput = z.input<typeof adminSettingsSchema>;
export type AdminSettingsInput = z.infer<typeof adminSettingsSchema>;
