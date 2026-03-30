import type { Product } from "@/types/product";

export type ProductListResponse = {
  products: Product[];
  pagination: {
    total: number;
    page: number;
    pages: number;
  };
};
