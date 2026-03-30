"use client";

import { create } from "zustand";
import {
  BASE_CURRENCY,
  DEFAULT_RATES,
  normalizeCurrency,
  normalizeRates,
  type CurrencyCode,
} from "@/lib/currency";

const LOCAL_STORAGE_KEY = "greenmind-currency";

type CurrencyRatesResponse = {
  baseCurrency?: string;
  rates?: Record<string, number>;
  fetchedAt?: string;
};

type CurrencyState = {
  selectedCurrency: CurrencyCode;
  baseCurrency: CurrencyCode;
  rates: Record<CurrencyCode, number>;
  fetchedAt: string | null;
  loadingRates: boolean;
  syncFromPreference: (currency?: string | null) => void;
  setSelectedCurrency: (currency: CurrencyCode, opts?: { persistToServer?: boolean }) => Promise<void>;
  ensureRates: (opts?: { force?: boolean }) => Promise<void>;
};

const readStoredCurrency = (): CurrencyCode => {
  if (typeof window === "undefined") return BASE_CURRENCY;
  return normalizeCurrency(window.localStorage.getItem(LOCAL_STORAGE_KEY));
};

const writeStoredCurrency = (currency: CurrencyCode) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_STORAGE_KEY, currency);
};

export const useCurrencyStore = create<CurrencyState>((set, get) => ({
  selectedCurrency: readStoredCurrency(),
  baseCurrency: BASE_CURRENCY,
  rates: { ...DEFAULT_RATES },
  fetchedAt: null,
  loadingRates: false,
  syncFromPreference: (currency) => {
    if (!currency) return;
    const normalized = normalizeCurrency(currency);
    writeStoredCurrency(normalized);
    set({ selectedCurrency: normalized });
  },
  setSelectedCurrency: async (currency, opts) => {
    const normalized = normalizeCurrency(currency);
    writeStoredCurrency(normalized);
    set({ selectedCurrency: normalized });

    if (opts?.persistToServer === false) return;

    try {
      await fetch("/api/users/preferences", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currency: normalized }),
      });
    } catch {
      // Keep local currency even if profile sync fails.
    }
  },
  ensureRates: async (opts) => {
    const { loadingRates, fetchedAt } = get();
    if (loadingRates) return;
    if (!opts?.force && fetchedAt) return;

    set({ loadingRates: true });
    try {
      const res = await fetch("/api/currency/rates", {
        method: "GET",
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as CurrencyRatesResponse;
      if (res.ok) {
        set({
          baseCurrency: normalizeCurrency(data.baseCurrency),
          rates: normalizeRates(data.rates),
          fetchedAt: data.fetchedAt || new Date().toISOString(),
        });
      }
    } finally {
      set({ loadingRates: false });
    }
  },
}));
