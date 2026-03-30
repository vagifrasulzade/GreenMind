"use client";

import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { RevenuePoint } from "@/components/admin/admin-data";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

type RevenueChartCardProps = {
  data: RevenuePoint[];
  range?: "7d" | "30d";
  onRangeChange?: (range: "7d" | "30d") => void;
};

export function RevenueChartCard({ data, range = "7d", onRangeChange }: RevenueChartCardProps) {
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("admin");
  const hasData = data.some((point) => Number(point.revenue || 0) > 0 || Number(point.orders || 0) > 0);

  return (
    <section className="rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{t.t("revenueChart.title")}</h3>
          <p className="text-sm text-zinc-500">{t.t("revenueChart.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onRangeChange?.("7d")}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${range === "7d" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-zinc-200 bg-zinc-50 text-zinc-600"}`}
          >
            {t.t("revenueChart.range7d")}
          </button>
          <button
            type="button"
            onClick={() => onRangeChange?.("30d")}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${range === "30d" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-zinc-200 bg-zinc-50 text-zinc-600"}`}
          >
            {t.t("revenueChart.range30d")}
          </button>
        </div>
      </div>

      {hasData ? (
        <div className="h-82.5 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--gm-chart-revenue)" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="var(--gm-chart-revenue)" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--gm-chart-grid)" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--gm-chart-axis)" }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--gm-chart-tick)" }} width={34} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  borderColor: "var(--gm-border-soft)",
                  backgroundColor: "var(--gm-surface)",
                  color: "var(--gm-text-primary)",
                }}
                formatter={(value, key) => {
                  const numericValue = typeof value === "number" ? value : Number(value ?? 0);
                  return [
                    key === "revenue" ? formatFromBase(numericValue, undefined, { maximumFractionDigits: 0 }) : numericValue,
                    key === "revenue" ? t.t("revenueChart.revenue") : t.t("revenueChart.orders"),
                  ];
                }}
              />
              <Area type="monotone" dataKey="revenue" stroke="var(--gm-chart-revenue)" strokeWidth={2.5} fill="url(#revenueFill)" />
              <Line type="monotone" dataKey="orders" stroke="var(--gm-chart-orders)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="grid h-65 place-items-center rounded-xl border border-zinc-100 bg-zinc-50 text-sm text-zinc-500">
          {t.t("revenueChart.empty")}
        </div>
      )}
    </section>
  );
}
