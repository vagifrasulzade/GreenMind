import Image from "next/image";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

type HeroContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageAlt: string;
  thumbAlt: string;
};

export default function HeroSection({ content }: { content: HeroContent }) {
  return (
    <section className="pt-8 sm:pt-12">
      <div className="relative overflow-hidden rounded-4xl bg-linear-to-br from-[#ECF7F3] via-[#F5FBF8] to-[#E3F2EC] px-6 py-10 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800 sm:px-10 lg:px-14 lg:py-14">
        <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[#B6DDCD]/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-[#9FD4BE]/25 blur-3xl" />
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <SectionHeading
              eyebrow={content.eyebrow}
              title={content.title}
              subtitle={content.subtitle}
            />
          </Reveal>

          <Reveal delay={0.12}>
            <div className="relative mx-auto w-full max-w-xl">
              <Image
                src="https://images.unsplash.com/photo-1512428813834-c702c7702b78?auto=format&fit=crop&w=1400&q=80"
                alt={content.imageAlt}
                width={1200}
                height={1000}
                className="h-100 w-full rounded-3xl object-cover shadow-[0_20px_45px_rgba(0,0,0,0.12)] sm:h-116"
                priority
              />
              <div className="absolute -bottom-6 -left-6 hidden h-32 w-32 overflow-hidden rounded-2xl border border-white/70 bg-white shadow-lg sm:block">
                <Image
                  src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=480&q=80"
                  alt={content.thumbAlt}
                  width={480}
                  height={480}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
