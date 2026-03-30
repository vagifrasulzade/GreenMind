"use client";

import { create } from "zustand";

type FilterState = {
  category: string;
  size: string;
  minPrice: number;
  maxPrice: number;
  sort: string;
  page: number;
  setFilters: (payload: Partial<Omit<FilterState, "setFilters" | "reset">>) => void;
  reset: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  category: "",
  size: "",
  minPrice: 0,
  maxPrice: 1000,
  sort: "newest",
  page: 1,
  setFilters: (payload) => set((state) => ({ ...state, ...payload })),
  reset: () => set({ category: "", size: "", minPrice: 0, maxPrice: 1000, sort: "newest", page: 1 }),
}));
