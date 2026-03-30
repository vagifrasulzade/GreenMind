import Container from "@/components/layout/Container";
import HeroSection from "@/components/about/HeroSection";
import StorySection from "@/components/about/StorySection";
import StatsSection from "@/components/about/StatsSection";
import WhyChooseUsSection from "@/components/about/WhyChooseUsSection";
import TeamSection from "@/components/about/TeamSection";
import BrandValuesSection from "@/components/about/BrandValuesSection";
import CtaSection from "@/components/about/CtaSection";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = getMessages(resolveLocale(locale));
  const about = messages.about;

  return (
    <main className="relative overflow-hidden bg-white pb-6 dark:bg-zinc-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-linear-to-b from-[#EEF8F4] to-transparent dark:from-zinc-900" />
      <Container>
        <div className="relative z-10">
          <HeroSection content={about.hero} />
          <StorySection content={about.story} />
          <StatsSection content={about.stats} />
          <WhyChooseUsSection content={about.whyChoose} />
          <TeamSection content={about.team} />
          <BrandValuesSection content={about.values} />
          <CtaSection locale={locale} content={about.cta} />
        </div>
      </Container>
    </main>
  );
}
