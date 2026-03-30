"use client";

import { useMemo } from "react";
import {
  convertFromBase,
  formatCurrencyFromBase,
  normalizeCurrency,
  type CurrencyCode,
} from "@/lib/currency";
import { useCurrencyStore } from "@/store/currency.store";

export function useCurrency() {
  const selectedCurrency = useCurrencyStore((s) => s.selectedCurrency);
  const rates = useCurrencyStore((s) => s.rates);
  const setSelectedCurrency = useCurrencyStore((s) => s.setSelectedCurrency);

  return useMemo(
    () => ({
      selectedCurrency,
      rates,
      setSelectedCurrency,
      convertFromBase: (amount: number, currency?: CurrencyCode) =>
        convertFromBase(amount, normalizeCurrency(currency || selectedCurrency), rates),
      formatFromBase: (amount: number, currency?: CurrencyCode, options?: Intl.NumberFormatOptions) =>
        formatCurrencyFromBase(amount, normalizeCurrency(currency || selectedCurrency), rates, options),
    }),
    [selectedCurrency, rates, setSelectedCurrency]
  );
}
