import { BookOpen, HeartHandshake, ShieldCheck, Sprout } from "lucide-react";
import { Card } from "@/components/ui/card";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

type ValuesContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  items: {
    quality: { title: string; text: string };
    sustainability: { title: string; text: string };
    care: { title: string; text: string };
    education: { title: string; text: string };
  };
};

function buildValues(content: ValuesContent) {
  return [
    { icon: ShieldCheck, title: content.items.quality.title, text: content.items.quality.text },
    { icon: Sprout, title: content.items.sustainability.title, text: content.items.sustainability.text },
    { icon: HeartHandshake, title: content.items.care.title, text: content.items.care.text },
    { icon: BookOpen, title: content.items.education.title, text: content.items.education.text },
  ];
}

export default function BrandValuesSection({ content }: { content: ValuesContent }) {
  const values = buildValues(content);

  return (
    <section className="py-16 sm:py-20">
      <SectionHeading
        center
        eyebrow={content.eyebrow}
        title={content.title}
        subtitle={content.subtitle}
      />

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        {values.map((value, index) => (
          <Reveal key={value.title} delay={index * 0.04}>
            <Card className="rounded-2xl border border-black/5 p-5">
              <div className="flex items-start gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#DCEFEA]">
                  <value.icon className="h-5 w-5 text-black" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-black">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-500">{value.text}</p>
                </div>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
