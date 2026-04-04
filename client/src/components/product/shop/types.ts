import type { Product } from "@/types/product";

export type ProductCategory = {
  _id: string;
  name: string;
};

export type ProductGridItem = Product;

export const SIZE_OPTIONS = ["S", "M", "L", "XL"] as const;
export const GARDENING_UNIT_OPTIONS = ["250 g", "500 g", "1 kg", "2 kg", "5 kg", "10 kg"] as const;

export const SORT_OPTIONS: Array<{ label: string; value: string }> = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "priceAsc" },
  { label: "Price: High to Low", value: "priceDesc" },
  { label: "Name", value: "name" },
];
