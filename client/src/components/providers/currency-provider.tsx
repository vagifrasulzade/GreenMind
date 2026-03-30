"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useCurrencyStore } from "@/store/currency.store";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const preferredCurrency = useAuthStore((s) => s.user?.preferences?.currency);
  const ensureRates = useCurrencyStore((s) => s.ensureRates);
  const syncFromPreference = useCurrencyStore((s) => s.syncFromPreference);

  useEffect(() => {
    void ensureRates();
  }, [ensureRates]);

  useEffect(() => {
    if (!preferredCurrency) return;
    syncFromPreference(preferredCurrency);
  }, [preferredCurrency, syncFromPreference]);

  return <>{children}</>;
}
