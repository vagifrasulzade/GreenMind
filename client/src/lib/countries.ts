/** ISO2 + display name + flag emoji for account address selector. */
export type CountryOption = { code: string; name: string; flag: string };

export const COUNTRIES: CountryOption[] = [
  { code: "AZ", name: "Azerbaijan", flag: "🇦🇿" },
  { code: "TR", name: "Turkey", flag: "🇹🇷" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "KR", name: "South Korea", flag: "🇰🇷" },
  { code: "RU", name: "Russia", flag: "🇷🇺" },
  { code: "UA", name: "Ukraine", flag: "🇺🇦" },
  { code: "PL", name: "Poland", flag: "🇵🇱" },
  { code: "SE", name: "Sweden", flag: "🇸🇪" },
];

export const DEFAULT_COUNTRY_CODE = "AZ";

/**
 * Resolves API / form values like "Azerbaijan", "AZ", or "AZ Azerbaijan" to a list row
 * so the flag emoji always shows when we recognize the country.
 */
export function resolveCountryOption(value: string | undefined | null): CountryOption | undefined {
  if (value == null) return undefined;
  const raw = String(value).trim();
  if (!raw) return undefined;

  const byName = COUNTRIES.find((c) => c.name === raw);
  if (byName) return byName;

  const upper = raw.toUpperCase();
  const byCode = COUNTRIES.find((c) => c.code.toUpperCase() === upper);
  if (byCode) return byCode;

  const byCodePrefix = COUNTRIES.find((c) => upper.startsWith(`${c.code.toUpperCase()} `));
  if (byCodePrefix) return byCodePrefix;

  const lower = raw.toLowerCase();
  const byIncludesName = COUNTRIES.find((c) => lower.includes(c.name.toLowerCase()));
  if (byIncludesName) return byIncludesName;

  return undefined;
}
