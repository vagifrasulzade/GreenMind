import { Bolt, Flower2, Headset, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import Reveal from "./Reveal";

type StatsContent = {
  varieties: string;
  customers: string;
  delivery: string;
  support: string;
};

function buildStats(content: StatsContent) {
  return [
    { icon: Flower2, value: "100+", label: content.varieties },
    { icon: Users, value: "10k+", label: content.customers },
    { icon: Bolt, value: "Fast", label: content.delivery },
    { icon: Headset, value: "24/7", label: content.support },
  ];
}

export default function StatsSection({ content }: { content: StatsContent }) {
  const stats = buildStats(content);

  return (
    <section className="pb-16 sm:pb-20">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Reveal key={stat.label} delay={index * 0.05}>
            <Card className="rounded-2xl border border-black/5 bg-white p-5 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#DCEFEA]">
                <stat.icon className="h-5 w-5 text-black" />
              </div>
              <p className="mt-4 text-3xl font-extrabold text-black">{stat.value}</p>
              <p className="mt-1 text-sm font-semibold text-gray-500">{stat.label}</p>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
