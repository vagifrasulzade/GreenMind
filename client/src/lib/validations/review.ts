import { z } from "zod";

const HALF_STEP = 0.5;

const isHalfStep = (value: number) => {
  const scaled = value / HALF_STEP;
  return Number.isInteger(scaled);
};

export const reviewFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((value) => !value || z.string().email().safeParse(value).success, {
      message: "Please enter a valid email",
    }),
  rating: z
    .number({ required_error: "Please select a rating" })
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5")
    .refine(isHalfStep, { message: "Rating must use 0.5 steps" }),
  comment: z.string().trim().min(1, "Comment is required"),
});

export type ReviewFormInput = z.infer<typeof reviewFormSchema>;
