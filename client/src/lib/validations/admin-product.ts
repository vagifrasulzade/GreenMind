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
  });

export const adminProductSchema = z.object({
  name: z.string().trim().min(2, "Product name is required"),
  slug: z.string().trim().min(2, "Slug is required"),
  sku: z.string().trim().optional().default(""),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .refine((value) => value.toLowerCase() !== "general", "Choose a real category"),
  price: z.coerce.number().min(0).optional().default(0),
  discountPrice: z.coerce.number().min(0).optional().default(0),
  stock: z.coerce.number().int().min(0).optional().default(0),
  shortDescription: z.string().trim().max(240).optional().default(""),
  description: z.string().trim().min(8, "Description is required"),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  variants: z.array(adminProductVariantSchema).optional().default([]),
  sizes: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Size name is required"),
        price: z.coerce.number().min(0, "Size price cannot be negative"),
        stock: z.coerce.number().int().min(0, "Size stock cannot be negative"),
      })
    )
    .optional()
    .default([]),
  status: z.enum(["active", "draft", "archived"]).default("active"),
  isBestSeller: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  image: z.string().trim().optional().or(z.literal("")),
  images: z.array(z.string().trim()).optional().default([]),
}).superRefine((value, ctx) => {
  const variants = Array.isArray(value.variants) ? value.variants : [];
  const sizes = Array.isArray(value.sizes) ? value.sizes : [];
  const hasSizeBased = variants.length > 0 || sizes.length > 0;

  if (!hasSizeBased && Number(value.stock || 0) < 0) {
    ctx.addIssue({
      code: "custom",
      path: ["stock"],
      message: "Stock cannot be negative",
    });
  }

  const seen = new Set<string>();
  variants.forEach((variant, index) => {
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
