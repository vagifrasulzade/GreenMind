import { getBestSelling, getProductBySlug, getProducts } from "./api";

export const useProductsApi = () => ({ getProducts, getProductBySlug, getBestSelling });
