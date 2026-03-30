import Link from "next/link";
import { BookOpenCheck, CircleHelp, Leaf, Truck } from "lucide-react";
import Container from "@/components/layout/Container";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function ResourcesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = getMessages(resolveLocale(locale));
  const content = messages.resourcesPage;

  const categories = content.categories;
  const featured = content.featured;
  const links = [
    { title: content.links[0], icon: Truck },
    { title: content.links[1], icon: CircleHelp },
    { title: content.links[2], icon: BookOpenCheck },
    { title: content.links[3], icon: Leaf },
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
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.categoriesTitle}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((item) => (
              <article key={item} className="rounded-2xl border border-[#DDEDE8] bg-white p-5 shadow-[0_8px_18px_rgba(0,0,0,0.04)]">
                <h3 className="text-lg font-bold text-black">{item}</h3>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.featuredTitle}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {featured.map((item) => (
              <article key={item.title} className="rounded-2xl border border-[#DDEDE8] bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/50">{item.category}</p>
                <h3 className="mt-2 text-lg font-bold text-black">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.description}</p>
                <Link href={`/${locale}/blog`} className="mt-4 inline-flex text-sm font-semibold text-black/70 hover:text-black">
                  {content.readMore}
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.linksTitle}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {links.map((item) => (
              <article key={item.title} className="rounded-2xl border border-[#DDEDE8] bg-linear-to-br from-[#F5FBF9] to-white p-5">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#DCEFEA]">
                  <item.icon className="h-5 w-5 text-black" />
                </div>
                <h3 className="mt-3 text-base font-bold text-black">{item.title}</h3>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.faqTitle}</h2>
          <Accordion type="single" collapsible className="mt-6" defaultValue="care">
            <AccordionItem value="care">
              <AccordionTrigger>{content.faq[0].q}</AccordionTrigger>
              <AccordionContent>{content.faq[0].a}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="track">
              <AccordionTrigger>{content.faq[1].q}</AccordionTrigger>
              <AccordionContent>{content.faq[1].a}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="help">
              <AccordionTrigger>{content.faq[2].q}</AccordionTrigger>
              <AccordionContent>{content.faq[2].a}</AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        <section className="py-14 sm:py-18">
          <div className="rounded-4xl bg-linear-to-r from-[#CFE5E0] to-[#DCEFEA] p-8 sm:p-10">
            <h2 className="text-3xl font-extrabold text-black">{content.cta.title}</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/contact`}
                className="rounded-xl bg-[#1F6B57] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#185546]"
              >
                {content.cta.contactUs}
              </Link>
              <Link href={`/${locale}/products`} className="rounded-xl border border-black/20 bg-white px-5 py-2.5 text-sm font-semibold text-black">
                {content.cta.exploreProducts}
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
