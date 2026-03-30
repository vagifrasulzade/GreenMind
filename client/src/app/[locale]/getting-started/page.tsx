import Link from "next/link";
import { BookOpenCheck, Box, CircleHelp, HandHelping, Leaf, Truck } from "lucide-react";
import Container from "@/components/layout/Container";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function GettingStartedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = getMessages(resolveLocale(locale));
  const content = messages.gettingStartedPage;

  const steps = content.steps;
  const tips = [
    { ...content.tips[0], icon: Leaf },
    { ...content.tips[1], icon: BookOpenCheck },
    { ...content.tips[2], icon: HandHelping },
    { ...content.tips[3], icon: CircleHelp },
  ];

  const support = [
    { ...content.support[0], icon: Truck },
    { ...content.support[1], icon: Box },
    { ...content.support[2], icon: HandHelping },
    { ...content.support[3], icon: CircleHelp },
  ];

  return (
    <main className="relative overflow-hidden bg-white pb-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-linear-to-b from-[#EDF8F4] to-transparent" />
      <Container>
        <section className="relative z-10 pt-8 sm:pt-12">
          <div className="rounded-4xl bg-linear-to-br from-[#EAF6F2] via-[#F3FAF7] to-[#E1F1EB] p-6 sm:p-10 lg:p-14">
            <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-black/70">
              {content.hero.badge}
            </p>
            <h1 className="mt-4 max-w-[14ch] text-4xl font-extrabold leading-tight text-black sm:text-5xl">
              {content.hero.title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
              {content.hero.subtitle}
            </p>
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.stepsTitle}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <article key={step} className="rounded-2xl border border-[#DDEDE8] bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/50">{content.step} {index + 1}</p>
                <h3 className="mt-2 text-lg font-bold text-black">{step}</h3>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <article className="rounded-2xl border border-[#DDEDE8] bg-linear-to-br from-[#F5FBF9] to-white p-6">
              <h3 className="text-2xl font-bold text-black">{content.howItWorks.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                {content.howItWorks.text}
              </p>
            </article>
            <article className="rounded-2xl border border-[#DDEDE8] bg-linear-to-br from-[#F5FBF9] to-white p-6">
              <h3 className="text-2xl font-bold text-black">{content.beginnerFriendly.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                {content.beginnerFriendly.text}
              </p>
            </article>
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.tipsTitle}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {tips.map((tip) => (
              <article key={tip.title} className="rounded-2xl border border-[#DDEDE8] bg-white p-5">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#DCEFEA]">
                  <tip.icon className="h-5 w-5 text-black" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-black">{tip.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{tip.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.supportTitle}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {support.map((item) => (
              <article key={item.title} className="rounded-2xl border border-[#DDEDE8] bg-white p-5">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#DCEFEA]">
                  <item.icon className="h-5 w-5 text-black" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-black">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.faqTitle}</h2>
          <Accordion type="single" collapsible className="mt-6" defaultValue="order">
            <AccordionItem value="order">
              <AccordionTrigger>{content.faq[0].q}</AccordionTrigger>
              <AccordionContent>{content.faq[0].a}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="tracking">
              <AccordionTrigger>{content.faq[1].q}</AccordionTrigger>
              <AccordionContent>{content.faq[1].a}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="beginner">
              <AccordionTrigger>{content.faq[2].q}</AccordionTrigger>
              <AccordionContent>{content.faq[2].a}</AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        <section className="py-2 sm:py-4">
          <div className="rounded-4xl bg-linear-to-r from-[#CFE5E0] to-[#DCEFEA] p-8 sm:p-10">
            <h2 className="text-3xl font-extrabold text-black">{content.cta.title}</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/products`}
                className="rounded-xl bg-[#1F6B57] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#185546]"
              >
                {content.cta.exploreProducts}
              </Link>
              <Link href={`/${locale}/contact`} className="rounded-xl border border-black/20 bg-white px-5 py-2.5 text-sm font-semibold text-black">
                {content.cta.contactSupport}
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
