import en from "@/messages/en.json";
import az from "@/messages/az.json";
import ru from "@/messages/ru.json";
import tr from "@/messages/tr.json";
import { defaultLocale, locales, type Locale } from "@/i18n/config";

export type Messages = typeof en;

const dictionaries: Record<Locale, Messages> = {
  en,
  az,
  ru,
  tr,
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge<T>(base: T, override: unknown): T {
  if (!isObject(base)) {
    return (override === undefined ? base : (override as T));
  }
  if (!isObject(override)) {
    return base;
  }

  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(override)) {
    const baseValue = (base as Record<string, unknown>)[key];
    const overrideValue = override[key];
    if (isObject(baseValue) && isObject(overrideValue)) {
      result[key] = deepMerge(baseValue, overrideValue);
    } else {
      result[key] = overrideValue;
    }
  }

  return result as T;
}

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function resolveLocale(value?: string): Locale {
  if (!value) return defaultLocale;
  return isLocale(value) ? value : defaultLocale;
}

export function getMessages(locale: string): Messages {
  const resolved = resolveLocale(locale);
  if (resolved === defaultLocale) return dictionaries[defaultLocale];
  return deepMerge(dictionaries[defaultLocale], dictionaries[resolved]);
}
