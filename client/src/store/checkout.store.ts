"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CheckoutMode = "cart" | "instant";

export type InstantCheckoutItem = {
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

type CheckoutState = {
  checkoutMode: CheckoutMode;
  instantCheckoutItem: InstantCheckoutItem | null;
  setCheckoutMode: (mode: CheckoutMode) => void;
  setInstantCheckoutItem: (item: InstantCheckoutItem) => void;
  clearInstantCheckoutItem: () => void;
};

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      checkoutMode: "cart",
      instantCheckoutItem: null,
      setCheckoutMode: (mode) => set({ checkoutMode: mode }),
      setInstantCheckoutItem: (item) =>
        set({
          checkoutMode: "instant",
          instantCheckoutItem: {
            ...item,
            quantity: Math.max(1, Number(item.quantity || 1)),
            price: Number(item.price || 0),
            stock: typeof item.stock === "number" ? item.stock : undefined,
          },
        }),
      clearInstantCheckoutItem: () => set({ instantCheckoutItem: null }),
    }),
    { name: "greenshop-checkout-mode" }
  )
);
