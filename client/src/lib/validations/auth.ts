import { z } from "zod";

const passwordStrengthRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
const phoneRegex = /^\+?[0-9][0-9\s()\-]{5,}$/;

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

/** Client login form (includes remember-me; strip before API) */
export const loginFormSchema = loginSchema.extend({
  rememberMe: z.boolean().optional()
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, "Full name is required").min(2, "Full name must be at least 2 characters"),
    country: z.string().trim().min(1, "Country is required"),
    phoneNumber: z.string().trim().min(1, "Phone number is required").regex(phoneRegex, "Please enter a valid phone number"),
    email: z.string().trim().min(1, "Email is required").email("Please enter a valid email address"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(passwordStrengthRegex, "Password must contain uppercase, lowercase and number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    acceptTerms: z.boolean().refine((v) => v === true, {
      message: "Please accept the Terms and Privacy Policy"
    })
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Please enter a valid email address")
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, "Reset token is required"),
    password: z
      .string()
      .min(1, "New password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(passwordStrengthRegex, "Password must contain uppercase, lowercase and number"),
    confirmPassword: z.string().min(1, "Please confirm your new password")
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type LoginFormInput = z.infer<typeof loginFormSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export type FieldErrors = Record<string, string[]>;

export const toFieldErrors = (error: z.ZodError): FieldErrors => {
  const flattened = error.flatten().fieldErrors;
  const output: FieldErrors = {};

  Object.entries(flattened).forEach(([key, value]) => {
    if (value !== undefined && Array.isArray(value) && value.length > 0) {
      output[key] = value;
    }
  });

  return output;
};
