import { Box, Sprout, Truck } from "lucide-react";
import Container from "@/components/layout/Container";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default function AboutSection({ locale }: { locale?: string }) {
  const messages = getMessages(resolveLocale(locale));
  const t = messages.about;
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-extrabold text-black">{t.hero.title}</h2>
          <p className="mt-3 text-[15px] text-gray-500">{t.hero.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-8 text-center md:grid-cols-3">
          {[
            {
              icon: Sprout,
              title: "Large Assortment",
              description: "We offer many different types of products with fewer variations in each category.",
            },
            {
              icon: Box,
              title: "Fast & Free Shipping",
              description: "4-day or less delivery time, free shipping and an expedited delivery option.",
            },
            {
              icon: Truck,
              title: "24/7 Support",
              description: "Answers to any business related inquiry 24/7 and in real-time.",
            },
          ].map((feature) => (
            <article key={feature.title} className="mx-auto max-w-xs">
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#DCEFEA]">
                <feature.icon size={28} strokeWidth={1.8} className="text-black" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-black">{feature.title}</h3>
              <p className="mt-3 text-sm text-gray-500">{feature.description}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
