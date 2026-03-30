export const locales = ["en", "az", "tr", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export type LocaleMeta = {
	flagCountry: string;
	code: string;
	nativeLabel: string;
	englishLabel: string;
	shortLabel: string;
};

export const localeMeta: Record<Locale, LocaleMeta> = {
	az: {
		flagCountry: "az",
		code: "AZ",
		nativeLabel: "Azərbaycan",
		englishLabel: "Azerbaijani",
		shortLabel: "AZ",
	},
	en: {
		flagCountry: "gb",
		code: "EN",
		nativeLabel: "English",
		englishLabel: "English",
		shortLabel: "EN",
	},
	ru: {
		flagCountry: "ru",
		code: "RU",
		nativeLabel: "Русский",
		englishLabel: "Russian",
		shortLabel: "RU",
	},
	tr: {
		flagCountry: "tr",
		code: "TR",
		nativeLabel: "Türkçe",
		englishLabel: "Turkish",
		shortLabel: "TR",
	},
};
