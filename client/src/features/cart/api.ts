import { api } from "@/lib/axios";
import type { CartPayload } from "@/features/cart/types";
import { useCartStore } from "@/store/cart.store";
import type { CartItem, CartItemIdentity } from "@/store/cart.store";

const CART_PERSIST_KEY = "greenshop-cart";
const LAST_GUEST_MERGE_TOKEN_KEY = "gm:last-guest-merge-token";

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

const sanitizeGuestItems = (items: unknown): CartItem[] => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      const candidate = item as Partial<CartItem>;
      if (!candidate || typeof candidate !== "object") return null;
      const legacyId = (candidate as Partial<CartItem> & { id?: string }).id;
      const productId = String(candidate.productId || legacyId || "").trim();
      if (!productId) return null;

      return {
        productId,
        variantId: candidate.variantId ? String(candidate.variantId) : undefined,
        size: candidate.size ? String(candidate.size) : undefined,
        sku: candidate.sku ? String(candidate.sku) : undefined,
        name: String(candidate.name || ""),
        slug: String(candidate.slug || ""),
        image: String(candidate.image || ""),
        price: Number(candidate.price || 0),
        quantity: Math.max(1, Number(candidate.quantity || 1)),
        stock: typeof candidate.stock === "number" ? candidate.stock : undefined,
      };
    })
    .filter((item): item is CartItem => Boolean(item));
};

export const getGuestCartItemsForSync = (): CartItem[] => {
  const storeState = useCartStore.getState() as { items?: unknown; source?: "guest" | "server" };
  if (storeState.source !== "server") {
    const storeItems = sanitizeGuestItems(storeState.items);
    if (storeItems.length > 0) return storeItems;
  }

  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CART_PERSIST_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as { state?: { items?: unknown; source?: "guest" | "server" } };
    if (parsed?.state?.source === "server") return [];
    const persistedItems = sanitizeGuestItems(parsed?.state?.items);
    return persistedItems;
  } catch {
    return [];
  }
};

const buildMergeToken = (guestItems: CartItem[]) => {
  const normalized = [...guestItems]
    .map((item) => ({
      productId: String(item.productId || "").trim(),
      variantId: String(item.variantId || "").trim(),
      size: String(item.size || "").trim().toLowerCase(),
      sku: String(item.sku || "").trim().toLowerCase(),
      quantity: Math.max(1, Number(item.quantity || 1)),
    }))
    .sort((a, b) =>
      `${a.productId}|${a.variantId}|${a.size}|${a.sku}`.localeCompare(
        `${b.productId}|${b.variantId}|${b.size}|${b.sku}`
      )
    );

  return `guest-merge-v1:${JSON.stringify(normalized)}`;
};

const readLastGuestMergeToken = () => {
  if (typeof window === "undefined") return "";
  return String(window.sessionStorage.getItem(LAST_GUEST_MERGE_TOKEN_KEY) || "").trim();
};

const writeLastGuestMergeToken = (token: string) => {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(LAST_GUEST_MERGE_TOKEN_KEY, token);
};

export const syncGuestCartToServer = async (guestItems: CartItem[]): Promise<CartPayload> => {
  if (!guestItems.length) return getCartApi();

  const mergeToken = buildMergeToken(guestItems);
  return (await api.post<CartPayload>("/cart/merge", {
    mergeToken,
    items: guestItems.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      variantId: item.variantId,
      size: item.size,
      sku: item.sku,
    })),
  })).data;
};

/**
 * Keeps guest cart items after login even if `/cart/merge` is unavailable/failing.
 */
export const syncGuestCartToServerWithFallback = async (guestItems: CartItem[]): Promise<CartPayload> => {
  if (!guestItems.length) return getCartApi();

  const mergeToken = buildMergeToken(guestItems);
  if (readLastGuestMergeToken() === mergeToken) {
    return getCartApi();
  }

  try {
    const merged = await syncGuestCartToServer(guestItems);
    writeLastGuestMergeToken(mergeToken);
    if (merged.items.length > 0) return merged;

    // Defensive path: some environments can return empty cart from merge despite valid guest items.
    // Fall back to line-by-line upsert to guarantee cart continuity across auth transition.
  } catch {
    // Continue with fallback strategy below.
  }

  const writeResults = await Promise.allSettled(
    guestItems.map((item) =>
      addCartItemApi({
        productId: item.productId,
        quantity: item.quantity,
        variantId: item.variantId,
        size: item.size,
        sku: item.sku,
      })
    )
  );

  const hasAtLeastOneSuccess = writeResults.some((result) => result.status === "fulfilled");
  if (!hasAtLeastOneSuccess) {
    throw new Error("Could not sync guest cart with server");
  }

  writeLastGuestMergeToken(mergeToken);

  return getCartApi();
};
