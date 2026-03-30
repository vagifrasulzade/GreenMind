"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useScopedI18n } from "@/i18n/provider";
import { shortFirstName } from "@/lib/initials";

type DashboardHeaderProps = {
  userName: string;
};

export function DashboardHeader({ userName }: DashboardHeaderProps) {
  const t = useScopedI18n("dashboardHome");
  const first = shortFirstName(userName);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl border border-[#e0efe9] bg-linear-to-br from-white via-[#f9fdfb] to-[#eef8f4] p-6 shadow-sm sm:p-8"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[#c5e8dc]/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 size-40 rounded-full bg-[#dcefe8]/60 blur-2xl" />
      <div className="relative flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6b9084]">
            <Sparkles className="size-3.5" strokeWidth={2} />
            {t.t("header.yourSpace")}
          </p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-[#163c31] sm:text-3xl">
            {t.t("header.welcome", { name: first })}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#56756c]">
            {t.t("header.description")}
          </p>
        </div>
        <div className="mt-4 shrink-0 rounded-xl border border-[#d6e8e3] bg-white/80 px-4 py-2.5 text-right shadow-sm backdrop-blur-sm sm:mt-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8aa99e]">{t.t("header.status")}</p>
          <p className="text-sm font-semibold text-[#163c31]">{t.t("header.activeMember")}</p>
        </div>
      </div>
    </motion.div>
  );
}
