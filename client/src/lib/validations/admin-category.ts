import { z } from "zod";

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required"),
  slug: z.string().trim().min(2, "Slug is required"),
  icon: z.string().trim().max(16, "Keep icon short").optional().or(z.literal("")),
  description: z.string().trim().max(240, "Description is too long").optional().or(z.literal("")),
  status: z.enum(["active", "hidden"]).default("active"),
  featured: z.boolean().default(false),
  image: z.string().trim().url("Please provide a valid image URL").optional().or(z.literal("")),
});

export type AdminCategoryFormInput = z.input<typeof adminCategorySchema>;
export type AdminCategoryInput = z.infer<typeof adminCategorySchema>;
