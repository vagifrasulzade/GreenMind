import { api } from "@/lib/axios";
import type { ProductListResponse } from "@/features/products/types";
import type { Product } from "@/types/product";

export type BestSellerProduct = {
  _id: string;
  title: string;
  slug: string;
  price: number;
  stock: number;
  image: string;
  category: {
    _id: string;
    name: string;
  };
};

export const getProducts = async (params: Record<string, string | number | boolean>) => {
  const { data } = await api.get<ProductListResponse>("/products", { params });
  return data;
};

export const getProductBySlug = async (slug: string) => {
  const res = await fetch(`/api/products/${slug}`, { cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string })?.message || "Product not found");
  }
  return data as Product;
};

export const getRelatedProductsBySlug = async (slug: string, limit = 4) => {
  try {
    const res = await fetch(`/api/products/${slug}/related?limit=${limit}`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json().catch(() => ({}));
    return (Array.isArray(data?.items) ? data.items : []) as Product[];
  } catch {
    return [];
  }
};

export const getBestSelling = async (limit = 8) => {
  const data = await fetch(`/api/products/best-sellers?limit=${limit}`, { cache: "no-store" }).then((res) => res.json());
  return data as { items: BestSellerProduct[]; total: number };
};

export const getBestSellers = async (limit = 8) => {
  return getBestSelling(limit);
};
