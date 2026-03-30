import { headers, cookies } from "next/headers";
import { defaultLocale, locales, type Locale } from "@/i18n/config";

function fromAcceptLanguage(headerValue: string | null): Locale | null {
	if (!headerValue) return null;
	const first = headerValue
		.split(",")
		.map((part) => part.trim().split(";")[0]?.toLowerCase())
		.find(Boolean);

	if (!first) return null;
	const base = first.split("-")[0];
	return locales.includes(base as Locale) ? (base as Locale) : null;
}

export const getRequestLocale = async (): Promise<Locale> => {
	const hdr = await headers();
	const pathname = hdr.get("x-pathname") || "";
	const fromPath = pathname.split("/")[1];
	if (fromPath && locales.includes(fromPath as Locale)) return fromPath as Locale;

	const cookieStore = await cookies();
	const fromCookie = cookieStore.get("NEXT_LOCALE")?.value;
	if (fromCookie && locales.includes(fromCookie as Locale)) return fromCookie as Locale;

	return fromAcceptLanguage(hdr.get("accept-language")) || defaultLocale;
};
