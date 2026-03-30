import { defaultLocale } from "./config";

export const getLocalePrefix = (locale?: string) => `/${locale || defaultLocale}`;
