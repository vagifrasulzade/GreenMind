import { api } from "@/lib/axios";
import type { CartPayload } from "@/features/cart/types";
import type { CartItemIdentity } from "@/store/cart.store";

const buildIdentityQuery = (identity?: CartItemIdentity) => {
  const params = new URLSearchParams();
  const variantId = String(identity?.variantId || "").trim();
  const size = String(identity?.size || "").trim();
  const sku = String(identity?.sku || "").trim();

  if (variantId) params.set("variantId", variantId);
  if (size) params.set("size", size);
  if (sku) params.set("sku", sku);

  const query = params.toString();
  return query ? `?${query}` : "";
};

export const getCartApi = async (): Promise<CartPayload> => (await api.get("/cart")).data;
export const addCartItemApi = async (payload: {
  productId: string;
  quantity: number;
  variantId?: string;
  size?: string;
  sku?: string;
}) => (await api.post<CartPayload>("/cart/items", payload)).data;
export const updateCartItemApi = async (productId: string, quantity: number, identity?: CartItemIdentity) =>
  (await api.patch<CartPayload>(`/cart/items/${productId}${buildIdentityQuery(identity)}`, { quantity })).data;
export const removeCartItemApi = async (productId: string, identity?: CartItemIdentity) =>
  (await api.delete<CartPayload>(`/cart/items/${productId}${buildIdentityQuery(identity)}`)).data;
export const setCouponApi = async (coupon: string) => (await api.patch<CartPayload>("/cart/coupon", { coupon })).data;
