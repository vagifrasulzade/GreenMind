import { Leaf, PackageCheck, Recycle, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

type WhyChooseContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  items: {
    healthy: { title: string; text: string };
    packaging: { title: string; text: string };
    guidance: { title: string; text: string };
    eco: { title: string; text: string };
  };
};

function buildFeatures(content: WhyChooseContent) {
  return [
    { icon: Leaf, title: content.items.healthy.title, text: content.items.healthy.text },
    { icon: PackageCheck, title: content.items.packaging.title, text: content.items.packaging.text },
    { icon: Sparkles, title: content.items.guidance.title, text: content.items.guidance.text },
    { icon: Recycle, title: content.items.eco.title, text: content.items.eco.text },
  ];
}

export default function WhyChooseUsSection({ content }: { content: WhyChooseContent }) {
  const features = buildFeatures(content);

  return (
    <section className="py-16 sm:py-20">
      <SectionHeading
        center
        eyebrow={content.eyebrow}
        title={content.title}
        subtitle={content.subtitle}
      />
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {features.map((feature, index) => (
          <Reveal key={feature.title} delay={index * 0.06}>
            <Card className="h-full rounded-2xl border border-black/5 p-5">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#DCEFEA]">
                <feature.icon className="h-5 w-5 text-black" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-black">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">{feature.text}</p>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
