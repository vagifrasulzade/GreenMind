import type { Product, ProductVariant } from "@/types/product";

export const getVariantKey = (variant: ProductVariant, index = 0) => {
  const raw = variant._id || variant.id || variant.size || `variant-${index}`;
  return String(raw);
};

export const isVariantSelectable = (variant: ProductVariant) => {
  return variant.isActive !== false && Number(variant.stock || 0) > 0;
};

export const getDefaultVariant = (variants: ProductVariant[]) => {
  if (!variants.length) return null;

  const defaultActive = variants.find((variant) => variant.isDefault && isVariantSelectable(variant));
  if (defaultActive) return defaultActive;

  const firstActive = variants.find(isVariantSelectable);
  if (firstActive) return firstActive;

  return variants[0] || null;
};

export const findVariantByKey = (variants: ProductVariant[], key: string | null | undefined) => {
  if (!key) return null;
  return variants.find((variant, index) => getVariantKey(variant, index) === key) || null;
};

export const buildProductVariants = (product: Product | null): ProductVariant[] => {
  if (!product) return [];

  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.map((variant) => ({
      ...variant,
      size: String(variant.size || "-"),
      price: Number(variant.price || 0),
      discountPrice: Number(variant.discountPrice || 0),
      stock: Number(variant.stock || 0),
      isDefault: Boolean(variant.isDefault),
      isActive: variant.isActive !== false,
    }));
  }

  return [
    {
      size: product.size || "M",
      price: Number(product.price || 0),
      discountPrice: Number(product.comparePrice || 0),
      stock: Number(product.stock || 0),
      isDefault: true,
      isActive: true,
      image: product.image,
    },
  ];
};

export const getVariantDisplayImages = (product: Product, selectedVariant: ProductVariant | null): string[] => {
  const baseImages = (Array.isArray(product.images) && product.images.length > 0 ? product.images : []).filter(Boolean);
  const variantImages = [selectedVariant?.image, ...(selectedVariant?.images || [])].filter(Boolean) as string[];

  if (!variantImages.length) {
    return baseImages.length ? baseImages : ["/images/products/placeholder.png"];
  }

  const merged = [...variantImages, ...baseImages];
  return Array.from(new Set(merged));
};