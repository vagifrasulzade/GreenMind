import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function normalizeImageSrc(src?: string | null, fallback = "/images/products/placeholder.png") {
  const raw = String(src || "").trim()
  if (!raw) return fallback

  if (/^https?:\/\//i.test(raw)) return raw
  if (/^(data:|blob:|javascript:)/i.test(raw)) return fallback

  const withoutPublic = raw.replace(/^public[\\/]/i, "")
  const normalized = withoutPublic.replace(/\\/g, "/")

  if (!normalized) return fallback
  return normalized.startsWith("/") ? normalized : `/${normalized}`
}
