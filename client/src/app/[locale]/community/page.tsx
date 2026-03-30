import Image from "next/image";
import Link from "next/link";
import { Flower2, HeartHandshake, Lightbulb, MessageCircleHeart, Sparkles, Users } from "lucide-react";
import Container from "@/components/layout/Container";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function CommunityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = getMessages(resolveLocale(locale));
  const content = messages.communityPage;

  const highlights = [
    { ...content.highlights[0], icon: Flower2 },
    { ...content.highlights[1], icon: Sparkles },
    { ...content.highlights[2], icon: Users },
    { ...content.highlights[3], icon: Lightbulb },
  ];

  const engagement = [
    { ...content.engagement[0], icon: Sparkles },
    { ...content.engagement[1], icon: MessageCircleHeart },
    { ...content.engagement[2], icon: HeartHandshake },
    { ...content.engagement[3], icon: Flower2 },
  ];

  const stories = content.stories;

  return (
    <main className="relative overflow-hidden bg-white pb-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-linear-to-b from-[#EDF8F4] to-transparent" />
      <Container>
        <section className="relative z-10 pt-8 sm:pt-12">
          <div className="overflow-hidden rounded-4xl bg-linear-to-br from-[#EAF6F2] via-[#F3FAF7] to-[#E1F1EB] p-6 sm:p-10 lg:p-14">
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
                src="https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=1200&q=80"
                alt={content.hero.imageAlt}
                width={1200}
                height={900}
                className="h-84 w-full rounded-3xl object-cover shadow-[0_20px_36px_rgba(0,0,0,0.12)] sm:h-96"
                priority
              />
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.about.title}</h2>
              <p className="mt-4 text-sm leading-relaxed text-gray-600 sm:text-base">
                {content.about.text}
              </p>
            </div>
            <Image
              src="https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1200&q=80"
              alt={content.about.imageAlt}
              width={1200}
              height={900}
              className="h-80 w-full rounded-3xl object-cover shadow-[0_12px_28px_rgba(0,0,0,0.08)] sm:h-88"
              loading="lazy"
            />
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {highlights.map((item) => (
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

        <section className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.engagementTitle}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {engagement.map((item) => (
              <article key={item.title} className="rounded-2xl border border-[#DDEDE8] bg-linear-to-br from-[#F5FBF9] to-white p-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#DCEFEA]">
                    <item.icon className="h-5 w-5 text-black" />
                  </div>
                  <h3 className="text-lg font-bold text-black">{item.title}</h3>
                </div>
                <p className="mt-3 text-sm text-gray-600">{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">{content.storiesTitle}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {stories.map((story) => (
              <article key={story.name} className="rounded-2xl border border-[#DDEDE8] bg-white p-5 shadow-[0_12px_22px_rgba(0,0,0,0.05)]">
                <div className="flex items-center gap-3">
                  <Image src={story.image} alt={story.name} width={90} height={90} className="h-14 w-14 rounded-xl object-cover" loading="lazy" />
                  <p className="font-semibold text-black">{story.name}</p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-gray-600">{story.quote}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-14 sm:py-18">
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
                {content.cta.contactUs}
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
