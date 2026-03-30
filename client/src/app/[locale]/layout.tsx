import ChromeGate from "@/components/layout/ChromeGate";
import { I18nProvider } from "@/i18n/provider";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = resolveLocale(locale);
  const messages = getMessages(resolvedLocale);

  return (
    <I18nProvider locale={resolvedLocale} messages={messages}>
      <ChromeGate locale={resolvedLocale}>{children}</ChromeGate>
    </I18nProvider>
  );
}
