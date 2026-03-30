import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Reveal from "./Reveal";

type CtaContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  shopNow: string;
  contactUs: string;
};

export default function CtaSection({ locale, content }: { locale: string; content: CtaContent }) {
  return (
    <section className="pb-16 pt-8 sm:pb-20">
      <Reveal>
        <div className="rounded-[2rem] bg-[#CFE5E0] p-8 sm:p-10 lg:p-12">
          <div className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/60">{content.eyebrow}</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-black sm:text-4xl">
                {content.title}
              </h2>
              <p className="mt-3 max-w-xl text-sm text-black/70 sm:text-base">
                {content.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href={`/${locale}/products`}>
                <Button size="lg" className="rounded-xl">
                  {content.shopNow} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href={`/${locale}/contacts`}>
                <Button variant="outline" size="lg" className="rounded-xl border-black/20 bg-white/70">
                  {content.contactUs}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
