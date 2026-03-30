"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { DashboardRecentOrder } from "@/features/dashboard/api";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

type RecentOrdersSectionProps = {
  locale: string;
  orders: DashboardRecentOrder[];
  loading?: boolean;
  error?: string | null;
};

function statusStyle(status: string) {
  const s = status.toLowerCase();
  if (s.includes("deliver")) return "bg-[#e8f5f0] text-[#21463a] border-transparent";
  if (s.includes("transit")) return "bg-[#fff8e6] text-[#7a5c1e] border-transparent";
  if (s.includes("process")) return "bg-[#e8eefb] text-[#2a3f7a] border-transparent";
  return "bg-[#f4f4f4] text-[#444] border-transparent";
}

export function RecentOrdersSection({ locale, orders, loading = false, error = null }: RecentOrdersSectionProps) {
  const base = `/${locale}`;
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("dashboardHome");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.12 }}
    >
      <Card className="rounded-2xl border-[#e0efe9] bg-white shadow-md shadow-black/4">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-semibold text-[#163c31]">{t.t("orders.title")}</CardTitle>
          <Button variant="ghost" size="sm" className="h-8 rounded-lg text-[#2d6b58]" asChild>
            <Link href={`${base}/profile/orders`}>
              {t.t("orders.viewAll")}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-4">
          <div className="overflow-x-auto">
            <table className="w-full min-w-130 text-sm">
              <thead>
                <tr className="border-b border-[#eef5f2] text-left text-[11px] font-semibold uppercase tracking-wide text-[#8aa99e]">
                  <th className="px-6 py-3">{t.t("orders.columns.order")}</th>
                  <th className="px-4 py-3">{t.t("orders.columns.status")}</th>
                  <th className="px-4 py-3">{t.t("orders.columns.total")}</th>
                  <th className="px-4 py-3">{t.t("orders.columns.date")}</th>
                  <th className="px-6 py-3 text-right"> </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="px-6 py-6 text-sm text-[#6b9084]" colSpan={5}>
                      {t.t("orders.loading")}
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td className="px-6 py-6 text-sm text-[#8b3a3a]" colSpan={5}>
                      {t.t("orders.error")}
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td className="px-6 py-6 text-sm text-[#6b9084]" colSpan={5}>
                      {t.t("orders.empty")}
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="border-b border-[#f4faf8] last:border-0">
                      <td className="px-6 py-3.5 font-medium text-[#163c31]">{o.id}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant="outline" className={cn("rounded-full font-medium", statusStyle(o.status))}>
                          {o.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#56756c]">{formatFromBase(o.total)}</td>
                      <td className="px-4 py-3.5 text-[#6b9084]">{o.date}</td>
                      <td className="px-6 py-3.5 text-right">
                        <Button size="sm" variant="outline" className="rounded-lg border-[#d6e8e3] text-xs" asChild>
                          <Link href={`${base}/profile/orders`}>{t.t("orders.details")}</Link>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
