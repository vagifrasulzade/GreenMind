import Container from "@/components/layout/Container";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = getMessages(resolveLocale(locale));
  const privacy = messages.privacy;
  const sections = Array.isArray(privacy.sections) ? privacy.sections : [];

  return (
    <main className="relative overflow-hidden bg-white pb-10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-linear-to-b from-[#EEF8F4] to-transparent" />
      <Container>
        <section className="relative z-10 pt-10 sm:pt-14">
          <div className="rounded-4xl bg-linear-to-br from-[#EAF6F2] via-[#F5FBF9] to-[#E4F2EC] p-6 sm:p-10 lg:p-12">
            <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-black/70">
              {privacy.badge}
            </p>
            <h1 className="mt-4 text-4xl font-extrabold text-black sm:text-5xl">{privacy.title}</h1>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-gray-600 sm:text-base">
              {privacy.subtitle}
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="grid gap-4">
            {sections.map((section) => (
              <article key={section.title} className="rounded-2xl border border-[#DCEDE8] bg-white p-5 shadow-[0_8px_20px_rgba(0,0,0,0.04)]">
                <h2 className="text-lg font-bold text-black">{section.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{section.text}</p>
              </article>
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
