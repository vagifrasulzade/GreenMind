import Image from "next/image";
import Link from "next/link";
import { BriefcaseBusiness, HeartHandshake, Rocket, Sparkles, Users } from "lucide-react";
import Container from "@/components/layout/Container";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function CareersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = getMessages(resolveLocale(locale));
  const content = messages.careersPage;

  const whyWork = [
    { ...content.whyWork[0], icon: Sparkles },
    { ...content.whyWork[1], icon: Rocket },
    { ...content.whyWork[2], icon: Users },
    { ...content.whyWork[3], icon: HeartHandshake },
  ];

  const roles = content.roles;
  const process = content.process;

  return (
    <main className="relative overflow-hidden bg-white pb-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-linear-to-b from-[#EDF8F4] to-transparent" />
      <Container>
        <section className="relative z-10 pt-8 sm:pt-12">
          <div className="rounded-4xl bg-linear-to-br from-[#EAF6F2] via-[#F3FAF7] to-[#E1F1EB] p-6 sm:p-10 lg:p-14">
            <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-black/70">
                  {content.hero.badge}
                </p>
                <h1 className="mt-4 max-w-[14ch] text-4xl font-extrabold leading-tight text-black sm:text-5xl">
                  {content.hero.title}
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-600 sm:text-base">
                  {content.hero.subtitle}
                </p>
              </div>
              <Image
                src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80"
                alt={content.hero.imageAlt}
                width={1200}
                height={900}
                className="h-84 w-full rounded-3xl object-cover sm:h-96"
                priority
              />
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.whyWorkTitle}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {whyWork.map((item) => (
              <article key={item.title} className="rounded-2xl border border-[#DDEDE8] bg-white p-5 shadow-[0_10px_20px_rgba(0,0,0,0.05)]">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#DCEFEA]">
                  <item.icon className="h-5 w-5 text-black" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-black">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <Image
              src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
              alt="GreenMind team culture"
              width={1200}
              height={900}
              className="h-80 w-full rounded-3xl object-cover sm:h-88"
              loading="lazy"
            />
            <div>
              <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.culture.title}</h2>
              <p className="mt-4 text-sm leading-relaxed text-gray-600 sm:text-base">
                {content.culture.text}
              </p>
            </div>
          </div>
        </section>

        <section id="open-roles" className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.openPositionsTitle}</h2>
          <div className="mt-6 grid gap-4">
            {roles.map((role) => (
              <article key={role.title} className="rounded-2xl border border-[#DDEDE8] bg-white p-5 shadow-[0_10px_20px_rgba(0,0,0,0.04)]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-black">{role.title}</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {role.department} . {role.location} . {role.type}
                    </p>
                  </div>
                  <button className="inline-flex items-center gap-2 rounded-xl bg-[#DCEFEA] px-4 py-2.5 text-sm font-semibold text-black">
                    {content.applyNow} <BriefcaseBusiness className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.processTitle}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((item, index) => (
              <article key={item} className="rounded-2xl border border-[#DDEDE8] bg-linear-to-br from-[#F5FBF9] to-white p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/50">{content.step} {index + 1}</p>
                <h3 className="mt-2 text-lg font-bold text-black">{item}</h3>
              </article>
            ))}
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.faqTitle}</h2>
          <Accordion type="single" collapsible className="mt-6" defaultValue="remote">
            <AccordionItem value="remote">
              <AccordionTrigger>{content.faq[0].q}</AccordionTrigger>
              <AccordionContent>{content.faq[0].a}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="timeline">
              <AccordionTrigger>{content.faq[1].q}</AccordionTrigger>
              <AccordionContent>{content.faq[1].a}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="multiple">
              <AccordionTrigger>{content.faq[2].q}</AccordionTrigger>
              <AccordionContent>{content.faq[2].a}</AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        <section className="py-2 sm:py-4">
          <div className="rounded-4xl bg-linear-to-r from-[#CFE5E0] to-[#DCEFEA] p-8 sm:p-10">
            <h2 className="text-3xl font-extrabold text-black">{content.cta.title}</h2>
            <Link
              href="#open-roles"
              className="mt-5 inline-flex rounded-xl bg-[#1F6B57] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_18px_rgba(31,107,87,0.28)] transition-colors hover:bg-[#185546]"
            >
              {content.cta.viewOpenRoles}
            </Link>
          </div>
        </section>
      </Container>
    </main>
  );
}
