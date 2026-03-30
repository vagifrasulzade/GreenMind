import Image from "next/image";
import Reveal from "./Reveal";

type HeroContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageAlt: string;
  responseLabel: string;
  responseValue: string;
};

export default function HeroSection({ content }: { content: HeroContent }) {
  return (
    <section className="pt-8 sm:pt-12">
      <div className="relative overflow-hidden rounded-4xl bg-linear-to-br from-[#ECF7F3] via-[#F5FBF8] to-[#E2F1EB] px-6 py-10 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800 sm:px-10 lg:px-14 lg:py-14">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#A7D5C4]/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-[#C7E6DB]/45 blur-3xl" />
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <div>
              <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-black/70 dark:bg-zinc-800 dark:text-zinc-300">
                {content.eyebrow}
              </p>
              <h1 className="mt-5 max-w-[12ch] text-4xl font-extrabold leading-tight text-black dark:text-zinc-100 sm:text-5xl lg:text-6xl">
                {content.title}
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-gray-600 dark:text-zinc-300 sm:text-base">
                {content.subtitle}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="relative mx-auto w-full max-w-xl">
              <Image
                src="https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=1400&q=80"
                alt={content.imageAlt}
                width={1400}
                height={1000}
                className="h-88 w-full rounded-3xl object-cover shadow-[0_22px_44px_rgba(0,0,0,0.12)] sm:h-100"
                priority
              />
              <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-lg backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95 sm:block">
                <p className="text-xs font-semibold uppercase tracking-wide text-black/60 dark:text-zinc-400">{content.responseLabel}</p>
                <p className="mt-1 text-sm font-bold text-black dark:text-zinc-100">{content.responseValue}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
