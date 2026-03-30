"use client";

import Link from "next/link";
import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { localizedPath, productsPath } from "@/lib/routes";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

export type OrderRow = {
  _id: string;
  status: string;
  total: number;
  createdAt: string;
  items?: { quantity?: number }[];
};

function statusClass(status: string) {
  const s = status.toLowerCase();
  if (s === "delivered") return "bg-[#e8f5f0] text-[#21463a] border-transparent";
  if (s === "shipped" || s === "processing") return "bg-[#fff8e6] text-[#7a5c1e] border-transparent";
  if (s === "cancelled") return "bg-[#fdeaea] text-[#8b3a3a] border-transparent";
  return "bg-[#f4f4f4] text-[#444] border-transparent";
}

type OrdersListProps = {
  locale: string;
  orders: OrderRow[];
  loading?: boolean;
};

export function OrdersList({ locale, orders, loading }: OrdersListProps) {
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("dashboard");
  const statusT = useScopedI18n("statuses");
  const browseHref = productsPath(locale);

  if (loading) {
    return <p className="text-sm text-[#56756c]">{t.t("ordersList.loading")}</p>;
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6e8e3] bg-[#f9fdfb] px-6 py-16 text-center">
        <Package className="mb-3 size-12 text-[#a8c9be]" strokeWidth={1.5} />
        <p className="font-medium text-[#163c31]">{t.t("ordersList.emptyTitle")}</p>
        <p className="mt-1 max-w-sm text-sm text-[#56756c]">{t.t("ordersList.emptySubtitle")}</p>
        <Button asChild className="mt-6 rounded-xl bg-[#dcefea] text-black hover:bg-[#cfe5e0] hover:text-black">
          <Link href={browseHref}>{t.t("ordersList.browsePlants")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((o) => {
        const orderId = String(o?._id || "").trim();
        const count = o.items?.reduce((a, i) => a + (i.quantity ?? 0), 0) ?? 0;
        const date = new Date(o.createdAt).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
        return (
          <div
            key={orderId || `${o.createdAt}-${o.total}`}
            className="flex flex-col gap-4 rounded-2xl border border-[#e8f2ee] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold text-[#163c31]">{t.t("ordersList.orderPrefix", { id: orderId ? orderId.slice(-8).toUpperCase() : t.t("ordersList.unknown") })}</p>
              <p className="text-xs text-[#6b9084]">{date}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={cn("rounded-full", statusClass(o.status))}>
                  {o.status === "pending"
                    ? statusT.t("pending")
                    : o.status === "paid"
                    ? statusT.t("paid")
                    : o.status === "processing"
                    ? statusT.t("processing")
                    : o.status === "shipped"
                    ? t.t("ordersList.shipped")
                    : o.status === "delivered"
                    ? statusT.t("delivered")
                    : o.status === "cancelled"
                    ? statusT.t("cancelled")
                    : o.status}
                </Badge>
                <span className="text-sm text-[#56756c]">
                  {count === 1 ? t.t("ordersList.itemsSingle", { count }) : t.t("ordersList.itemsPlural", { count })}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:flex-col sm:items-end">
              <p className="text-lg font-semibold tabular-nums text-[#163c31]">{formatFromBase(o.total)}</p>
              {orderId ? (
                <Button size="sm" variant="outline" className="rounded-xl border-[#d6e8e3]" asChild>
                  <Link href={localizedPath(locale, "orders", orderId)}>{t.t("ordersList.viewDetails")}</Link>
                </Button>
              ) : (
                <Button size="sm" variant="outline" className="rounded-xl border-[#d6e8e3]" disabled>
                  {t.t("ordersList.viewDetails")}
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
