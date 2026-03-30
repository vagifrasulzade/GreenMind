import Image from "next/image";
import { Leaf, Sparkles, Telescope } from "lucide-react";
import { Card } from "@/components/ui/card";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

type StoryContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  imageAlt: string;
  highlights: {
    quality: string;
    design: string;
    lifestyle: string;
  };
};

function buildHighlights(content: StoryContent) {
  return [
    { icon: Leaf, label: content.highlights.quality },
    { icon: Telescope, label: content.highlights.design },
    { icon: Sparkles, label: content.highlights.lifestyle },
  ];
}

export default function StorySection({ content }: { content: StoryContent }) {
  const highlights = buildHighlights(content);

  return (
    <section className="py-16 sm:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <Image
            src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1200&q=80"
            alt={content.imageAlt}
            width={1200}
            height={1200}
            className="h-104 w-full rounded-3xl object-cover shadow-[0_14px_30px_rgba(0,0,0,0.08)]"
          />
        </Reveal>

        <Reveal delay={0.1}>
          <SectionHeading
            eyebrow={content.eyebrow}
            title={content.title}
            subtitle={content.subtitle}
          />
          <p className="mt-5 text-sm leading-relaxed text-gray-600 sm:text-base">
            {content.body}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {highlights.map((item) => (
              <Card key={item.label} className="rounded-2xl border-0 bg-[#F2FAF7] p-4 shadow-none">
                <item.icon className="h-5 w-5 text-black" />
                <p className="mt-2 text-xs font-semibold text-black/80">{item.label}</p>
              </Card>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
