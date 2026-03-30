import { defaultLocale, locales } from "@/i18n/config";

function sanitizeSegment(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const lowered = trimmed.toLowerCase();
  if (lowered === "undefined" || lowered === "null") return null;

  const withoutSlashes = trimmed.replace(/^\/+|\/+$/g, "");
  return withoutSlashes || null;
}

export function normalizeLocale(locale?: string): string {
  const firstSegment = sanitizeSegment(locale)?.split("/")[0]?.toLowerCase();
  if (firstSegment && locales.includes(firstSegment as (typeof locales)[number])) {
    return firstSegment;
  }
  return defaultLocale;
}

export function localizedPath(locale: string | undefined, ...segments: Array<string | undefined>): string {
  const normalizedLocale = normalizeLocale(locale);
  const cleanSegments = segments
    .map((segment) => sanitizeSegment(segment))
    .filter((segment): segment is string => Boolean(segment))
    .map((segment) => encodeURIComponent(segment));

  return cleanSegments.length > 0
    ? `/${normalizedLocale}/${cleanSegments.join("/")}`
    : `/${normalizedLocale}`;
}

export function productsPath(locale?: string): string {
  return localizedPath(locale, "products");
}

export function productPath(locale?: string, slug?: string): string {
  const safeSlug = sanitizeSegment(slug);
  if (!safeSlug) return productsPath(locale);
  return localizedPath(locale, "product", safeSlug);
}
