"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  variantId?: string;
  size?: string;
  sku?: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  stock?: number;
};

export type CartItemIdentity = {
  variantId?: string;
  size?: string;
  sku?: string;
};

const normalizeIdentityPart = (value?: string) => String(value || "").trim().toLowerCase();

const getIdentity = (item: CartItemIdentity) => ({
  variantId: normalizeIdentityPart(item.variantId),
  size: normalizeIdentityPart(item.size),
  sku: normalizeIdentityPart(item.sku),
});

const isSameCartLine = (
  item: CartItem,
  productId: string,
  identity: CartItemIdentity = {}
) => {
  if (item.productId !== productId) return false;

  const current = getIdentity(item);
  const target = getIdentity(identity);

  if (target.variantId) return current.variantId === target.variantId;
  if (target.sku) return current.sku === target.sku;
  if (target.size) return current.size === target.size;

  return !current.variantId && !current.sku && !current.size;
};

type CartState = {
  items: CartItem[];
  coupon: string;
  source: "guest" | "server";
  setCoupon: (coupon: string) => void;
  replaceFromServer: (payload: {
    items: Array<{
      productId: string;
      variantId?: string;
      title: string;
      slug: string;
      size?: string;
      sku?: string;
      stock?: number;
      price: number;
      quantity: number;
      image: string;
    }>;
    coupon?: string;
  }) => void;
  addItem: (item: CartItem) => void;
  updateQty: (productId: string, quantity: number, identity?: CartItemIdentity) => void;
  removeItem: (productId: string, identity?: CartItemIdentity) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      coupon: "",
      source: "guest",
      setCoupon: (coupon) => set({ coupon }),
      replaceFromServer: (payload) =>
        set({
          items: (payload.items || []).map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            name: item.title,
            slug: item.slug,
            size: item.size || "",
            sku: item.sku || "",
            image: item.image,
            price: Number(item.price || 0),
            quantity: Math.max(1, Number(item.quantity || 1)),
            stock: typeof item.stock === "number" ? item.stock : undefined,
          })),
          coupon: String(payload.coupon || ""),
          source: "server",
        }),
      addItem: (item) =>
        set((state) => {
          const idx = state.items.findIndex((i) => isSameCartLine(i, item.productId, item));
          if (idx > -1) {
            const items = [...state.items];
            const nextStock = typeof item.stock === "number" ? item.stock : typeof items[idx].stock === "number" ? items[idx].stock : undefined;
            const nextQty = items[idx].quantity + item.quantity;
            if (typeof nextStock === "number") {
              const clamped = nextStock <= 0 ? items[idx].quantity : Math.min(nextQty, nextStock);
              items[idx].quantity = Math.max(1, clamped);
            } else {
              items[idx].quantity = nextQty;
            }
            if (typeof item.stock === "number") items[idx].stock = item.stock;
            return { items, source: "guest" };
          }
          const safeStock = typeof item.stock === "number" ? item.stock : undefined;
          return { items: [...state.items, { ...item, stock: safeStock }], source: "guest" };
        }),
      updateQty: (productId, quantity, identity) =>
        set((state) => ({
          items: state.items.map((i) => {
            if (!isSameCartLine(i, productId, identity)) return i;
            const requested = Math.max(1, quantity);
            if (typeof i.stock === "number" && Number.isFinite(i.stock)) {
              const clamped = Math.min(requested, Math.max(1, Math.floor(i.stock)));
              return { ...i, quantity: clamped };
            }
            return { ...i, quantity: requested };
          }),
          source: "guest",
        })),
      removeItem: (productId, identity) =>
        set((state) => ({
          items: state.items.filter((i) => !isSameCartLine(i, productId, identity)),
          source: "guest",
        })),
      clear: () => set({ items: [], coupon: "", source: "guest" }),
    }),
    { name: "greenshop-cart" }
  )
);
