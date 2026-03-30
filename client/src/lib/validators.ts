import { z } from "zod";

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(6),
});

export const checkoutSchema = z.object({
  fullName: z.string().min(2),
  email: z.email(),
  phone: z.string().min(5),
  street: z.string().min(2),
  city: z.string().min(2),
  zip: z.string().min(2),
  country: z.string().min(2),
});
