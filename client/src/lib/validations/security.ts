import { z } from "zod";

const passwordStrengthRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "dashboard.securityForm.errors.currentPasswordRequired"),
    newPassword: z
      .string()
      .min(8, "dashboard.securityForm.errors.newPasswordMin")
      .max(128)
      .regex(passwordStrengthRegex, "dashboard.securityForm.errors.newPasswordStrength"),
    confirmPassword: z.string().min(1, "dashboard.securityForm.errors.confirmPasswordRequired"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "dashboard.securityForm.errors.passwordMismatch",
    path: ["confirmPassword"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
