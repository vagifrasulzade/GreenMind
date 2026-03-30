import { HeartPulse, Leaf, ShieldCheck, Truck } from "lucide-react";

const items = [
  { icon: Leaf, title: "Plant Care Support", text: "Expert guidance for healthy growth at home." },
  { icon: Truck, title: "Safe Delivery", text: "Protective eco-packaging and fast shipping." },
  { icon: ShieldCheck, title: "Healthy Plant Guarantee", text: "Fresh quality checks before dispatch." },
  { icon: HeartPulse, title: "Always Here to Help", text: "Friendly support from GreenMind team." },
];

export function ProductTrustStrip() {
  return (
    <section className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.title} className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3">
          <item.icon className="mb-2 h-5 w-5 text-emerald-600" />
          <p className="text-sm font-semibold text-zinc-900">{item.title}</p>
          <p className="mt-1 text-xs text-zinc-600">{item.text}</p>
        </div>
      ))}
    </section>
  );
}
