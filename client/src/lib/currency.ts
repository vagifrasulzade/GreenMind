export type CurrencyCode = "USD" | "TRY" | "AZN" | "RUB";

export const BASE_CURRENCY: CurrencyCode = "USD";

export const SUPPORTED_CURRENCIES: CurrencyCode[] = ["USD", "TRY", "AZN", "RUB"];

export const DEFAULT_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  TRY: 34,
  AZN: 1.7,
  RUB: 92,
};

const CURRENCY_LOCALES: Record<CurrencyCode, string> = {
  USD: "en-US",
  TRY: "tr-TR",
  AZN: "az-AZ",
  RUB: "ru-RU",
};

export function isSupportedCurrency(value: unknown): value is CurrencyCode {
  return typeof value === "string" && SUPPORTED_CURRENCIES.includes(value as CurrencyCode);
}

export function normalizeCurrency(value: unknown): CurrencyCode {
  return isSupportedCurrency(value) ? value : BASE_CURRENCY;
}

export function normalizeRates(input?: Record<string, number> | null): Record<CurrencyCode, number> {
  const next = { ...DEFAULT_RATES };

  for (const currency of SUPPORTED_CURRENCIES) {
    const candidate = Number(input?.[currency]);
    if (Number.isFinite(candidate) && candidate > 0) {
      next[currency] = candidate;
    }
  }

  next.USD = 1;
  return next;
}

export function convertFromBase(amount: number, currency: CurrencyCode, rates: Record<CurrencyCode, number>) {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const rate = Number(rates?.[currency] || 0);
  if (!Number.isFinite(rate) || rate <= 0) return safeAmount;
  return safeAmount * rate;
}

export function formatCurrencyFromBase(
  amount: number,
  currency: CurrencyCode,
  rates: Record<CurrencyCode, number>,
  options?: Intl.NumberFormatOptions
) {
  const converted = convertFromBase(amount, currency, rates);
  return new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
    ...options,
  }).format(converted);
}
