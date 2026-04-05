"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type WishlistState = {
  ids: string[];
  setIds: (ids: string[]) => void;
  toggle: (id: string) => void;
  clear: () => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      setIds: (ids) => {
        const unique = Array.from(new Set((ids || []).map((id) => String(id).trim()).filter(Boolean)));
        set({ ids: unique });
      },
      toggle: (id) => {
        const ids = get().ids.includes(id) ? get().ids.filter((x) => x !== id) : [...get().ids, id];
        set({ ids });
      },
      clear: () => set({ ids: [] }),
    }),
    { name: "greenshop-wishlist" }
  )
);
