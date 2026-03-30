import { z } from "zod";
import { countries } from "@/data/countries";

const countryCodes = new Set(countries.map((c) => c.code));

export const addressFormSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(40),
  fullName: z.string().trim().min(1, "Full name is required").max(120),
  countryCode: z
    .string()
    .length(2, "Country is required")
    .refine((c) => countryCodes.has(c), "Choose a country"),
  phoneCountryCode: z
    .string()
    .length(2)
    .refine((c) => countryCodes.has(c), "Choose a dialing country"),
  phoneLocal: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .refine((v) => v.replace(/\D/g, "").length >= 6, "Enter at least 6 digits")
    .refine((v) => v.replace(/\D/g, "").length <= 15, "Too many digits"),
  state: z.string().max(80).optional().or(z.literal("")),
  city: z.string().trim().min(1, "City is required").max(80),
  line1: z.string().trim().min(1, "Address line 1 is required").max(200),
  line2: z.string().max(200).optional().or(z.literal("")),
  zip: z.string().trim().min(2, "Postal code is required").max(24),
  isDefault: z.boolean().optional(),
});

export type AddressFormInput = z.infer<typeof addressFormSchema>;
