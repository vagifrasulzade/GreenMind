import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Reveal from "./Reveal";

type FaqContent = {
  badge: string;
  title: string;
  items: Array<{
    q: string;
    a: string;
  }>;
};

export default function FaqSection({ content }: { content: FaqContent }) {
  return (
    <section className="py-14 sm:py-18">
      <Reveal>
        <div className="mx-auto max-w-4xl text-center">
          <p className="inline-flex rounded-full bg-[#DCEFEA] px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-black/70">
            {content.badge}
          </p>
          <h2 className="mt-4 text-3xl font-extrabold text-black sm:text-4xl">{content.title}</h2>
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <Accordion type="single" collapsible className="mx-auto mt-8 max-w-4xl" defaultValue="faq-0">
          {content.items.map((item, idx) => (
            <AccordionItem key={item.q} value={`faq-${idx}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}
