import Link from "next/link";
import { Check } from "lucide-react";
import Container from "@/components/layout/Container";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const plans = [
  {
    name: "Starter",
    price: "$9/mo",
    description: "Great for new plant lovers.",
    features: ["Basic support", "Curated recommendations", "Standard delivery updates"],
    recommended: false,
  },
  {
    name: "Plus",
    price: "$19/mo",
    description: "Balanced plan with premium benefits.",
    features: ["Priority support", "Exclusive plant care content", "Faster order updates"],
    recommended: true,
  },
  {
    name: "Premium",
    price: "$39/mo",
    description: "Full premium experience for enthusiasts.",
    features: ["Premium support", "Exclusive member offers", "Personalized recommendations", "Priority delivery perks"],
    recommended: false,
  },
];

const comparison = [
  { feature: "Support level", starter: "Basic", plus: "Priority", premium: "Premium" },
  { feature: "Care content", starter: "Limited", plus: "Exclusive", premium: "Exclusive+" },
  { feature: "Delivery updates", starter: "Standard", plus: "Fast", premium: "Priority" },
  { feature: "Personal recommendations", starter: "-", plus: "-", premium: "Yes" },
];

export default async function PricingPage() {
  return (
    <main className="relative overflow-hidden bg-white pb-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-linear-to-b from-[#EDF8F4] to-transparent" />
      <Container>
        <section className="relative z-10 pt-8 sm:pt-12">
          <div className="rounded-4xl bg-linear-to-br from-[#EAF6F2] via-[#F3FAF7] to-[#E1F1EB] p-6 sm:p-10 lg:p-14">
            <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-black/70">
              Pricing
            </p>
            <h1 className="mt-4 max-w-[14ch] text-4xl font-extrabold leading-tight text-black sm:text-5xl">
              Simple pricing for every plant lover
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
              Choose a membership tier for care plans, premium support, and lifestyle-focused plant benefits.
            </p>
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <div className="grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`rounded-3xl border p-6 shadow-[0_12px_24px_rgba(0,0,0,0.05)] ${
                  plan.recommended
                    ? "border-[#9FC8BF] bg-linear-to-br from-[#EAF7F2] to-white"
                    : "border-[#DDEDE8] bg-white"
                }`}
              >
                {plan.recommended ? (
                  <p className="inline-flex rounded-full bg-[#CFE5E0] px-3 py-1 text-xs font-semibold uppercase tracking-widest text-black">
                    Recommended
                  </p>
                ) : null}
                <h2 className="mt-3 text-2xl font-bold text-black">{plan.name}</h2>
                <p className="mt-1 text-sm text-gray-600">{plan.description}</p>
                <p className="mt-4 text-3xl font-extrabold text-black">{plan.price}</p>
                <ul className="mt-4 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-gray-700">
                      <Check className="mt-0.5 h-4 w-4 text-[#3A7F6D]" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button className="mt-6 w-full rounded-xl bg-[#1F6B57] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#185546]">
                  Choose Plan
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="py-2 sm:py-4">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">Comparison</h2>
          <div className="mt-6 overflow-hidden rounded-2xl border border-[#DDEDE8]">
            <table className="w-full bg-white text-left text-sm">
              <thead className="bg-[#F5FBF9]">
                <tr>
                  <th className="px-4 py-3 font-semibold text-black">Feature</th>
                  <th className="px-4 py-3 font-semibold text-black">Starter</th>
                  <th className="px-4 py-3 font-semibold text-black">Plus</th>
                  <th className="px-4 py-3 font-semibold text-black">Premium</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.feature} className="border-t border-[#EEF5F2]">
                    <td className="px-4 py-3 font-medium text-black">{row.feature}</td>
                    <td className="px-4 py-3 text-gray-600">{row.starter}</td>
                    <td className="px-4 py-3 text-gray-600">{row.plus}</td>
                    <td className="px-4 py-3 text-gray-600">{row.premium}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="py-14 sm:py-18">
          <h2 className="text-3xl font-extrabold text-black sm:text-4xl">FAQs</h2>
          <Accordion type="single" collapsible className="mt-6" defaultValue="change">
            <AccordionItem value="change">
              <AccordionTrigger>Can I change plans later?</AccordionTrigger>
              <AccordionContent>Yes, you can upgrade or switch your plan from your account settings.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="free">
              <AccordionTrigger>Is there a free option?</AccordionTrigger>
              <AccordionContent>GreenMind shopping is open for everyone. Plans unlock premium service benefits.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="benefits">
              <AccordionTrigger>What benefits are included?</AccordionTrigger>
              <AccordionContent>Benefits vary by tier and include support speed, care content, and delivery perks.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        <section className="py-2 sm:py-4">
          <div className="rounded-4xl bg-linear-to-r from-[#CFE5E0] to-[#DCEFEA] p-8 sm:p-10">
            <h2 className="text-3xl font-extrabold text-black">Choose the plan that fits your green lifestyle</h2>
            <Link
              href="#"
              className="mt-5 inline-flex rounded-xl bg-[#1F6B57] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#185546]"
            >
              Get Started
            </Link>
          </div>
        </section>
      </Container>
    </main>
  );
}
