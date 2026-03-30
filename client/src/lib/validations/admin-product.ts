import { z } from "zod";

const adminProductVariantSchema = z
  .object({
    size: z.string().trim().min(1, "Size is required"),
    price: z.coerce.number().positive("Price must be greater than 0"),
    discountPrice: z.coerce.number().min(0).optional().default(0),
    stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
    sku: z.string().trim().optional().default(""),
    isDefault: z.boolean().optional().default(false),
    isActive: z.boolean().optional().default(true),
  })
  .superRefine((value, ctx) => {
    if (Number(value.discountPrice || 0) > value.price) {
      ctx.addIssue({
        code: "custom",
        message: "Discount price must be less than or equal to price",
        path: ["discountPrice"],
      });
    }
  });

export const adminProductSchema = z.object({
  name: z.string().trim().min(2, "Product name is required"),
  slug: z.string().trim().min(2, "Slug is required"),
  category: z.string().trim().min(1, "Category is required"),
  price: z.coerce.number().min(0).optional().default(0),
  discountPrice: z.coerce.number().min(0).optional().default(0),
  stock: z.coerce.number().int().min(0).optional().default(0),
  shortDescription: z.string().trim().max(240).optional().default(""),
  description: z.string().trim().min(8, "Description is required"),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  variants: z.array(adminProductVariantSchema).min(1, "At least one variant is required"),
  status: z.enum(["active", "draft", "archived"]).default("active"),
  isBestSeller: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  image: z.string().trim().url("Please provide a valid image URL").optional().or(z.literal("")),
  images: z.array(z.string().trim().url("Invalid image URL")).optional().default([]),
}).superRefine((value, ctx) => {
  if (!Array.isArray(value.variants)) {
    return;
  }

  const seen = new Set<string>();
  value.variants.forEach((variant, index) => {
    const key = variant.size.trim().toLowerCase();
    if (seen.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["variants", index, "size"],
        message: "Duplicate size is not allowed",
      });
    }
    seen.add(key);
  });
});

export type AdminProductFormInput = z.input<typeof adminProductSchema>;
export type AdminProductInput = z.infer<typeof adminProductSchema>;
