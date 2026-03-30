const BASE_CURRENCY = "USD";
const SUPPORTED_CURRENCIES = ["USD", "TRY", "AZN", "RUB"];

const FALLBACK_RATES = {
  USD: 1,
  TRY: 34,
  AZN: 1.7,
  RUB: 92,
};

let ratesCache = {
  rates: { ...FALLBACK_RATES },
  fetchedAt: null,
};

const CACHE_TTL_MS = 1000 * 60 * 30;

const normalizeRates = (rates) => {
  const next = { ...FALLBACK_RATES };

  for (const code of SUPPORTED_CURRENCIES) {
    const value = Number(rates?.[code]);
    if (Number.isFinite(value) && value > 0) {
      next[code] = value;
    }
  }

  next.USD = 1;
  return next;
};

const fetchRatesFromProvider = async () => {
  const symbols = SUPPORTED_CURRENCIES.join(",");
  const url = `https://api.exchangerate.host/latest?base=${BASE_CURRENCY}&symbols=${symbols}`;
  const res = await fetch(url, { method: "GET" });

  if (!res.ok) {
    throw new Error(`Exchange provider failed with status ${res.status}`);
  }

  const payload = await res.json().catch(() => ({}));
  return normalizeRates(payload?.rates || {});
};

const getExchangeRates = async ({ forceRefresh = false } = {}) => {
  const now = Date.now();
  const hasFreshCache =
    !forceRefresh &&
    ratesCache.fetchedAt &&
    now - ratesCache.fetchedAt < CACHE_TTL_MS;

  if (hasFreshCache) {
    return {
      baseCurrency: BASE_CURRENCY,
      supportedCurrencies: SUPPORTED_CURRENCIES,
      rates: ratesCache.rates,
      fetchedAt: new Date(ratesCache.fetchedAt).toISOString(),
      stale: false,
    };
  }

  try {
    const rates = await fetchRatesFromProvider();
    ratesCache = { rates, fetchedAt: now };
    return {
      baseCurrency: BASE_CURRENCY,
      supportedCurrencies: SUPPORTED_CURRENCIES,
      rates,
      fetchedAt: new Date(now).toISOString(),
      stale: false,
    };
  } catch {
    const fallbackFetchedAt = ratesCache.fetchedAt || now;
    return {
      baseCurrency: BASE_CURRENCY,
      supportedCurrencies: SUPPORTED_CURRENCIES,
      rates: ratesCache.rates,
      fetchedAt: new Date(fallbackFetchedAt).toISOString(),
      stale: true,
    };
  }
};

const formatBaseCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: BASE_CURRENCY,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

module.exports = {
  BASE_CURRENCY,
  SUPPORTED_CURRENCIES,
  getExchangeRates,
  formatBaseCurrency,
};
