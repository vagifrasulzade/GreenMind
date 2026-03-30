import { countries, DEFAULT_COUNTRY, findCountryByCode } from "@/data/countries";
import { resolveCountryOption } from "@/lib/countries";

/** Maps saved address country (full name, ISO code, or legacy text) to a data/countries ISO code. */
export function countryNameOrLegacyToCode(stored: string | undefined | null): string {
  if (!stored?.trim()) return DEFAULT_COUNTRY.code;
  const t = stored.trim();
  const byName = countries.find((c) => c.name === t);
  if (byName) return byName.code;
  const upper = t.toUpperCase();
  const byCode = countries.find((c) => c.code === upper);
  if (byCode) return byCode.code;
  const byPrefix = countries.find((c) => upper.startsWith(`${c.code} `));
  if (byPrefix) return byPrefix.code;
  const resolved = resolveCountryOption(t);
  if (resolved) {
    const match = countries.find((c) => c.code === resolved.code);
    if (match) return match.code;
    const byResolvedName = countries.find((c) => c.name === resolved.name);
    if (byResolvedName) return byResolvedName.code;
  }
  return DEFAULT_COUNTRY.code;
}

/**
 * Splits a stored international phone string into dial country + local part for PhoneNumberInput.
 */
export function parseStoredPhone(stored: string | undefined | null): {
  phoneCountryCode: string;
  phoneLocal: string;
} {
  if (!stored?.trim()) {
    return { phoneCountryCode: DEFAULT_COUNTRY.code, phoneLocal: "" };
  }
  const raw = String(stored).trim();
  const compact = raw.replace(/\s+/g, "");
  const hasExplicitInternationalPrefix = compact.startsWith("+") || compact.startsWith("00");

  // If the saved value has no explicit international prefix, treat it as a local number
  // and keep the default country (AZ) instead of guessing from leading digits (e.g. 7... -> RU).
  if (!hasExplicitInternationalPrefix) {
    const digitsOnly = raw.replace(/\D/g, "");
    return { phoneCountryCode: DEFAULT_COUNTRY.code, phoneLocal: digitsOnly };
  }

  const dialLen = (d: string) => d.replace("+", "").length;
  const sorted = [...countries].sort((a, b) => dialLen(b.dialCode) - dialLen(a.dialCode));
  for (const c of sorted) {
    const dial = c.dialCode;
    const bare = dial.replace("+", "");
    if (compact.startsWith(dial)) {
      const rest = compact.slice(dial.length);
      return { phoneCountryCode: c.code, phoneLocal: normalizeLocalPart(rest) };
    }
    if (compact.startsWith(`+${bare}`)) {
      const rest = compact.slice(1 + bare.length);
      return { phoneCountryCode: c.code, phoneLocal: normalizeLocalPart(rest) };
    }
  }
  const digitsOnly = stored.replace(/\D/g, "");
  return { phoneCountryCode: DEFAULT_COUNTRY.code, phoneLocal: digitsOnly };
}

function normalizeLocalPart(rest: string): string {
  const trimmed = rest.replace(/^0+/, "");
  return trimmed;
}

export function buildPhoneForApi(phoneCountryCode: string, phoneLocal: string): string {
  const c = findCountryByCode(phoneCountryCode);
  const local = phoneLocal.trim();
  return `${c.dialCode} ${local}`.replace(/\s+/g, " ").trim();
}

export function countryCodeToName(countryCode: string): string {
  return findCountryByCode(countryCode).name;
}
