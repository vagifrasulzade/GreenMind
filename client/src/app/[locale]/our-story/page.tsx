import Image from "next/image";
import Link from "next/link";
import { HeartHandshake, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import Container from "@/components/layout/Container";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function OurStoryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = getMessages(resolveLocale(locale));
  const content = messages.ourStoryPage;

  const timeline = content.timeline;
  const values = [
    { title: content.values[0], icon: ShieldCheck },
    { title: content.values[1], icon: Leaf },
    { title: content.values[2], icon: HeartHandshake },
    { title: content.values[3], icon: Sparkles },
  ];
  const stats = content.stats;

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
                src="https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=1200&q=80"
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
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.timelineTitle}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {timeline.map((item) => (
              <article key={item.year} className="rounded-2xl border border-[#DDEDE8] bg-white p-5 shadow-[0_10px_20px_rgba(0,0,0,0.05)]">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/50">{item.year}</p>
                <h3 className="mt-2 text-xl font-bold text-black">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <article className="rounded-2xl border border-[#DDEDE8] bg-linear-to-br from-[#F5FBF9] to-white p-6">
              <h3 className="text-2xl font-bold text-black">{content.mission.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                {content.mission.text}
              </p>
            </article>
            <article className="rounded-2xl border border-[#DDEDE8] bg-linear-to-br from-[#F5FBF9] to-white p-6">
              <h3 className="text-2xl font-bold text-black">{content.vision.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                {content.vision.text}
              </p>
            </article>
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.valuesTitle}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((item) => (
              <article key={item.title} className="rounded-2xl border border-[#DDEDE8] bg-white p-5 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#DCEFEA]">
                  <item.icon className="h-5 w-5 text-black" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-black">{item.title}</h3>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <div className="grid gap-5 md:grid-cols-3">
            <Image
              src="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80"
              alt={content.galleryAlt[0]}
              width={900}
              height={900}
              className="h-72 w-full rounded-3xl object-cover"
              loading="lazy"
            />
            <Image
              src="https://images.unsplash.com/photo-1512428813834-c702c7702b78?auto=format&fit=crop&w=900&q=80"
              alt={content.galleryAlt[1]}
              width={900}
              height={900}
              className="h-72 w-full rounded-3xl object-cover"
              loading="lazy"
            />
            <Image
              src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=80"
              alt={content.galleryAlt[2]}
              width={900}
              height={900}
              className="h-72 w-full rounded-3xl object-cover"
              loading="lazy"
            />
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item) => (
              <article key={item.label} className="rounded-2xl border border-[#DDEDE8] bg-white p-5">
                <p className="text-3xl font-extrabold text-black">{item.value}</p>
                <p className="mt-1 text-sm text-gray-600">{item.label}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <div className="rounded-4xl bg-linear-to-r from-[#CFE5E0] to-[#DCEFEA] p-8 sm:p-10">
            <h2 className="text-3xl font-extrabold text-black">{content.cta.title}</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/products`}
                className="rounded-xl bg-[#1F6B57] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#185546]"
              >
                {content.cta.shopNow}
              </Link>
              <Link href={`/${locale}/contact`} className="rounded-xl border border-black/20 bg-white px-5 py-2.5 text-sm font-semibold text-black">
                {content.cta.contactUs}
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
