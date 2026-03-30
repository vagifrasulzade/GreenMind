import Container from "@/components/layout/Container";
import HeroSection from "@/components/contact/HeroSection";
import ContactMainSection from "@/components/contact/ContactMainSection";
import MapSection from "@/components/contact/MapSection";
import FaqSection from "@/components/contact/FaqSection";
import BottomCtaSection from "@/components/contact/BottomCtaSection";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function ContactsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = getMessages(resolveLocale(locale));
  const contact = messages.contact;

  return (
    <div className="relative overflow-hidden bg-white pb-6 dark:bg-zinc-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-linear-to-b from-[#EDF8F4] to-transparent dark:from-zinc-900" />
      <Container>
        <div className="relative z-10">
          <HeroSection content={contact.hero} />
          <ContactMainSection content={contact.main} />
          <MapSection content={contact.map} />
          <FaqSection content={contact.faq} />
          <BottomCtaSection locale={locale} content={contact.cta} />
        </div>
      </Container>
    </div>
  );
}
