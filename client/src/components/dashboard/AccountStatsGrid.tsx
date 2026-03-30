"use client";

import { motion } from "framer-motion";
import { Bell, Heart, Package, Truck } from "lucide-react";
import { useScopedI18n } from "@/i18n/provider";

type Stat = { label: string; value: string | number; icon: typeof Package };

type AccountStatsGridProps = {
  totalOrders: number;
  activeOrders: number;
  savedItems: number;
  notifications: number;
  loading?: boolean;
};

export function AccountStatsGrid({
  totalOrders,
  activeOrders,
  savedItems,
  notifications,
  loading = false,
}: AccountStatsGridProps) {
  const t = useScopedI18n("dashboardHome");
  const stats: Stat[] = [
    { label: t.t("stats.totalOrders"), value: loading ? "--" : totalOrders, icon: Package },
    { label: t.t("stats.activeOrders"), value: loading ? "--" : activeOrders, icon: Truck },
    { label: t.t("stats.savedItems"), value: loading ? "--" : savedItems, icon: Heart },
    { label: t.t("stats.notifications"), value: loading ? "--" : notifications, icon: Bell },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.1 + i * 0.04 }}
          className="flex items-center gap-3 rounded-2xl border border-[#e8f2ee] bg-white px-4 py-3.5 shadow-sm"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#f4fbf8] text-[#163c31]">
            <s.icon className="size-4.5" strokeWidth={1.8} />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8aa99e]">{s.label}</p>
            <p className="text-xl font-semibold tabular-nums text-[#163c31]">{s.value}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
