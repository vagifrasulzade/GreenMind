"use client";

import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { useScopedI18n } from "@/i18n/provider";

type StatCardProps = {
  title: string;
  value: string;
  trend: string;
  trendUp: boolean;
  icon: LucideIcon;
  points: number[];
};

export function StatCard({ title, value, trend, trendUp, icon: Icon, points }: StatCardProps) {
  const t = useScopedI18n("admin");
  const max = Math.max(...points);

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      whileHover={{ y: -4 }}
      className="group rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm) transition hover:-translate-y-0.5 hover:shadow-(--gm-shadow-md)"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-500">{title}</p>
          <h3 className="mt-1.5 text-[1.85rem] font-semibold tracking-[-0.02em] text-zinc-900">{value}</h3>
          <p className="mt-1 text-xs text-zinc-400">{t.t("shared.vsPreviousPeriod")}</p>
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-emerald-200 bg-linear-to-b from-emerald-50 to-white text-emerald-700">
          <Icon className="h-5 w-5" />
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <p className={`inline-flex items-center gap-1 text-sm font-semibold ${trendUp ? "text-emerald-600" : "text-rose-500"}`}>
          {trendUp ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
          {trend}
        </p>
        <div className="flex items-end gap-1">
          {points.map((p, idx) => (
            <span key={idx} className="w-1.5 rounded-full bg-linear-to-t from-emerald-200 to-emerald-400/70" style={{ height: `${(p / max) * 18 + 6}px` }} />
          ))}
        </div>
      </div>
    </motion.article>
  );
}
