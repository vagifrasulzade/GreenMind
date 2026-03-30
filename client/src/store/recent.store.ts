"use client";

import { create } from "zustand";

type RecentState = {
  slugs: string[];
  pushRecent: (slug: string) => void;
  clearRecent: () => void;
};

export const useRecentStore = create<RecentState>((set, get) => ({
  slugs: [],
  pushRecent: (slug) => {
    const next = [slug, ...get().slugs.filter((s) => s !== slug)].slice(0, 12);
    set({ slugs: next });
  },
  clearRecent: () => set({ slugs: [] }),
}));
