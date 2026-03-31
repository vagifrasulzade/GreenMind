"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";

type TranslateValues = Record<string, string | number>;

type I18nContextValue = {
  locale: Locale;
  messages: Messages;
  t: (key: string, values?: TranslateValues) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function getNestedValue(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, part) => {
    if (!acc || typeof acc !== "object") return undefined;
    return (acc as Record<string, unknown>)[part];
  }, source);
}

function interpolate(template: string, values?: TranslateValues): string {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (_, token: string) => {
    const replacement = values[token];
    return replacement === undefined ? `{${token}}` : String(replacement);
  });
}

export function I18nProvider({ locale, messages, children }: { locale: Locale; messages: Messages; children: ReactNode }) {
  const value = useMemo<I18nContextValue>(() => {
    const t = (key: string, values?: TranslateValues) => {
      const raw = getNestedValue(messages, key);
      if (typeof raw !== "string") return key;
      return interpolate(raw, values);
    };

    return { locale, messages, t };
  }, [locale, messages]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return ctx;
}

export function useScopedI18n(namespace: string) {
  const { t, locale, messages } = useI18n();
  const scopedTranslate = useCallback(
    (key: string, values?: TranslateValues) => t(`${namespace}.${key}`, values),
    [namespace, t]
  );

  return useMemo(
    () => ({
      locale,
      messages,
      t: scopedTranslate,
    }),
    [locale, messages, scopedTranslate]
  );
}
