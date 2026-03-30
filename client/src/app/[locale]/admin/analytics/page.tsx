"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Activity, BarChart3, Package, ShoppingBag, Target, Truck, Users } from "lucide-react";

import { CategoryDistributionCard } from "@/components/admin/CategoryDistributionCard";
import { RevenueChartCard } from "@/components/admin/RevenueChartCard";
import { ScheduleCard } from "@/components/admin/ScheduleCard";
import { StatCard } from "@/components/admin/StatCard";
import { WeeklyPerformanceCard } from "@/components/admin/WeeklyPerformanceCard";
import {
  getAdminAnalyticsApi,
  getAdminAnalyticsCustomersApi,
  getAdminAnalyticsOrdersApi,
  getAdminAnalyticsProductsApi,
  getAdminDashboardActionItemsApi,
  getAdminPerformanceApi,
  getAdminSalesTrendApi,
} from "@/features/admin/api";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

type AnalyticsPayload = {
  summary?: {
    users?: number;
    products?: number;
    orders?: number;
    categories?: number;
    notifications?: number;
  };
  trends?: {
    delivered?: number;
    cancelled?: number;
    products?: number;
  };
};

export default function AdminAnalyticsPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("admin");
  const [range, setRange] = useState<"7d" | "30d">("7d");
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [revenue, setRevenue] = useState<Array<{ name: string; revenue: number; orders: number }>>([]);
  const [overview, setOverview] = useState<{ pending: number; processing: number; delivered: number; cancelled: number } | null>(null);
  const [customers, setCustomers] = useState<{ totalUsers: number; newUsersLast30Days: number; growthRate: number } | null>(null);
  const [products, setProducts] = useState<{ totalProducts: number; lowStockCount: number; categoryPerformance: Array<{ _id: string; name: string; products: number; inStock: number }> } | null>(null);
  const [performance, setPerformance] = useState<{
    revenue: { value: number; growthPct: number };
    conversion: { value: number; deltaPct: number };
    catalogGrowth: { value: number; growthPct: number };
    customerBase: { value: number; growthPct: number };
  } | null>(null);
  const [actionItems, setActionItems] = useState<Array<{ title: string; at: string; tone?: "green" | "blue" | "amber" }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [analyticsData, salesTrendData, orderData, customerData, productData, performanceData, actionItemsData] = await Promise.all([
        getAdminAnalyticsApi(),
        getAdminSalesTrendApi(range),
        getAdminAnalyticsOrdersApi(),
        getAdminAnalyticsCustomersApi(),
        getAdminAnalyticsProductsApi(),
        getAdminPerformanceApi(),
        getAdminDashboardActionItemsApi(),
      ]);
      setAnalytics(analyticsData);
      setRevenue(
        Array.isArray(salesTrendData.points)
          ? salesTrendData.points.map((point) => ({
              name: point.name,
              revenue: Number(point.revenue || 0),
              orders: Number(point.orders || 0),
            }))
          : []
      );
      setOverview(orderData.orderStatusSummary);
      setCustomers(customerData);
      setProducts(productData);
      setPerformance({
        revenue: {
          value: Number(performanceData?.revenue?.value || 0),
          growthPct: Number(performanceData?.revenue?.growthPct || 0),
        },
        conversion: {
          value: Number(performanceData?.conversion?.value || 0),
          deltaPct: Number(performanceData?.conversion?.deltaPct || 0),
        },
        catalogGrowth: {
          value: Number(performanceData?.catalogGrowth?.value || 0),
          growthPct: Number(performanceData?.catalogGrowth?.growthPct || 0),
        },
        customerBase: {
          value: Number(performanceData?.customerBase?.value || 0),
          growthPct: Number(performanceData?.customerBase?.growthPct || 0),
        },
      });
      setActionItems(
        Array.isArray(actionItemsData?.items)
          ? actionItemsData.items.slice(0, 3).map((item) => ({
              title: item.title,
              at: `${Number(item.value || 0)} open`,
              tone: item.tone,
            }))
          : []
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t.t("analyticsPage.errors.load"));
      setRevenue([]);
      setOverview(null);
      setCustomers(null);
      setProducts(null);
      setPerformance(null);
      setActionItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [range]);

  const cards = useMemo(() => {
    const summary = analytics?.summary;
    const trends = analytics?.trends;
    const delivered = Number(trends?.delivered || 0);
    const cancelled = Number(trends?.cancelled || 0);
    const ordersTotal = Math.max(1, delivered + cancelled + Number(overview?.pending || 0) + Number(overview?.processing || 0));
    const deliveredRate = ((delivered / ordersTotal) * 100).toFixed(1);
    const cancelledRate = ((cancelled / ordersTotal) * 100).toFixed(1);
    const productCount = Number(summary?.products ?? trends?.products ?? 0);
    const orderPoints = revenue.map((point) => Math.max(1, Math.round(Number(point.orders || 0))));
    const revenuePoints = revenue.map((point) => Math.max(1, Math.round(Number(point.revenue || 0) / 100)));
    return [
      {
        title: t.t("analyticsPage.cards.delivered"),
        value: String(delivered),
        trend: `${deliveredRate}%`,
        trendUp: true,
        points: orderPoints.length ? orderPoints : [1, 1, 1, 1, 1, 1, 1],
        icon: Truck,
      },
      {
        title: t.t("analyticsPage.cards.cancelled"),
        value: String(cancelled),
        trend: `${cancelledRate}%`,
        trendUp: false,
        points: orderPoints.length ? orderPoints.map((point) => Math.max(1, Math.round(point * 0.5))) : [1, 1, 1, 1, 1, 1, 1],
        icon: BarChart3,
      },
      {
        title: t.t("analyticsPage.cards.catalogSize"),
        value: String(productCount),
        trend: t.t("analyticsPage.cards.lowStockTrend", { count: Number(products?.lowStockCount || 0) }),
        trendUp: true,
        points: revenuePoints.length ? revenuePoints : [1, 1, 1, 1, 1, 1, 1],
        icon: Package,
      },
    ];
  }, [analytics, overview, products?.lowStockCount, revenue]);

  const totalRevenue = useMemo(
    () => revenue.reduce((sum, point) => sum + Number(point.revenue || 0), 0),
    [revenue]
  );
  const totalOrders = useMemo(
    () => revenue.reduce((sum, point) => sum + Number(point.orders || 0), 0),
    [revenue]
  );
  const conversionRate = useMemo(() => {
    const users = Number(customers?.totalUsers || analytics?.summary?.users || 0);
    if (users <= 0) return "0.0";
    return ((totalOrders / users) * 100).toFixed(1);
  }, [analytics?.summary?.users, customers?.totalUsers, totalOrders]);
  const orderBreakdown = useMemo(
    () => [
      { label: t.t("statuses.delivered"), value: Number(overview?.delivered || analytics?.trends?.delivered || 0), tone: "bg-emerald-500" },
      { label: t.t("statuses.processing"), value: Number(overview?.processing || 0), tone: "bg-sky-500" },
      { label: t.t("statuses.pending"), value: Number(overview?.pending || 0), tone: "bg-amber-500" },
      { label: t.t("statuses.cancelled"), value: Number(overview?.cancelled || analytics?.trends?.cancelled || 0), tone: "bg-rose-500" },
    ],
    [analytics?.trends?.cancelled, analytics?.trends?.delivered, overview, t]
  );
  const weeklyBars = useMemo(
    () => revenue.map((point) => Math.max(1, Math.round(Number(point.orders || 0)))),
    [revenue]
  );
  const revenueGrowthLabel = `${(performance?.revenue.growthPct || 0) >= 0 ? "+" : ""}${(performance?.revenue.growthPct || 0).toFixed(2)}% growth`;
  const conversionDeltaLabel = `${(performance?.conversion.deltaPct || 0) >= 0 ? "+" : ""}${(performance?.conversion.deltaPct || 0).toFixed(2)} pts`;
  const customerGrowthLabel = `${(performance?.customerBase.growthPct || 0) >= 0 ? "+" : ""}${(performance?.customerBase.growthPct || 0).toFixed(2)}% growth`;
  const categoryGrowth = useMemo(
    () => [
      ...(products?.categoryPerformance || []).slice(0, 4).map((item, index) => ({
        label: item.name,
        value: Number(item.products || 0),
        tone: ["bg-emerald-500", "bg-sky-500", "bg-violet-500", "bg-amber-500"][index] || "bg-emerald-500",
      })),
    ],
    [products?.categoryPerformance]
  );

  return (
    <div className="space-y-6 pb-8">
      <section className="gm-surface-elevated p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-zinc-900">{t.t("analyticsPage.title")}</h2>
            <p className="mt-1 text-sm text-zinc-500">{t.t("analyticsPage.subtitle")}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-600">{t.t("dashboardHeader.last30Days")}</span>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{t.t("analyticsPage.liveSync")}</span>
          </div>
        </div>
      </section>

      {error ? (
        <section className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
          <button type="button" onClick={() => void load()} className="ml-3 font-semibold underline underline-offset-2">
            {t.t("shared.retry")}
          </button>
        </section>
      ) : null}

      {loading ? (
        <section className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-40 animate-pulse rounded-2xl border border-zinc-100 bg-white" />
          ))}
        </section>
      ) : (
      <section className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </section>
      )}

      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <RevenueChartCard data={revenue} range={range} onRangeChange={setRange} />
        <div className="space-y-6">
          <WeeklyPerformanceCard
            value={t.t("analyticsPage.ordersValue", { count: totalOrders })}
            trend={conversionDeltaLabel}
            bars={weeklyBars.length > 0 ? weeklyBars : [1, 1, 1, 1, 1, 1, 1]}
          />
          <div className="mx-auto w-full max-w-130">
            <CategoryDistributionCard title={t.t("analyticsPage.orderStatusAnalytics")} subtitle={t.t("analyticsPage.orderStatusSubtitle")} items={orderBreakdown} />
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_1fr_1fr]">
        <div className="rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{t.t("analyticsPage.performanceComparison")}</h3>
            <span className="rounded-lg bg-zinc-50 px-2.5 py-1 text-xs text-zinc-500">{t.t("analyticsPage.monthOverMonth")}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <article className="rounded-xl border border-zinc-100 bg-zinc-50/60 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">{t.t("analyticsPage.revenue")}</p>
              <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-zinc-900">{formatFromBase(totalRevenue, undefined, { maximumFractionDigits: 0 })}</p>
              <p
                className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${
                  (performance?.revenue.growthPct || 0) >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
                {revenueGrowthLabel}
              </p>
            </article>
            <article className="rounded-xl border border-zinc-100 bg-zinc-50/60 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">{t.t("analyticsPage.conversion")}</p>
              <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-zinc-900">{conversionRate}%</p>
              <p
                className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${
                  (performance?.conversion.deltaPct || 0) >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                <Target className="h-3.5 w-3.5" />
                {conversionDeltaLabel}
              </p>
            </article>
            <article className="rounded-xl border border-zinc-100 bg-zinc-50/60 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">{t.t("analyticsPage.catalogGrowth")}</p>
              <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-zinc-900">{products?.totalProducts ?? analytics?.summary?.products ?? 0}</p>
              <p
                className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${
                  (performance?.catalogGrowth.growthPct || 0) >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                {(performance?.catalogGrowth.growthPct || 0) >= 0 ? "+" : ""}
                {t.t("analyticsPage.newListings", { value: (performance?.catalogGrowth.growthPct || 0).toFixed(2) })}
              </p>
            </article>
            <article className="rounded-xl border border-zinc-100 bg-zinc-50/60 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">{t.t("analyticsPage.customerBase")}</p>
              <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-zinc-900">{customers?.totalUsers ?? analytics?.summary?.users ?? 0}</p>
              <p
                className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${
                  (performance?.customerBase.growthPct || 0) >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                {customerGrowthLabel}
              </p>
            </article>
          </div>
        </div>

        <CategoryDistributionCard
          title={t.t("analyticsPage.bestSellingCategories")}
          subtitle={t.t("analyticsPage.bestSellingCategoriesSubtitle")}
          items={categoryGrowth}
        />

        <ScheduleCard items={actionItems} />
      </section>

      <section className="rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{t.t("analyticsPage.comparativeSnapshot")}</h3>
          <span className="rounded-lg bg-zinc-50 px-2.5 py-1 text-xs text-zinc-500">{t.t("analyticsPage.crossMetricView")}</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: t.t("analyticsPage.snapshot.totalRevenue"), value: formatFromBase(totalRevenue, undefined, { maximumFractionDigits: 0 }), trend: revenueGrowthLabel, trendUp: (performance?.revenue.growthPct || 0) >= 0 },
            { title: t.t("analyticsPage.snapshot.totalOrders"), value: totalOrders.toLocaleString(), trend: `${(performance?.conversion.deltaPct || 0) >= 0 ? "+" : ""}${(performance?.conversion.deltaPct || 0).toFixed(2)} pts`, trendUp: (performance?.conversion.deltaPct || 0) >= 0 },
            { title: t.t("analyticsPage.snapshot.newUsers30d"), value: String(customers?.newUsersLast30Days || 0), trend: `+${(customers?.growthRate || 0).toFixed(1)}%`, trendUp: true },
            { title: t.t("analyticsPage.snapshot.lowStock"), value: String(products?.lowStockCount || 0), trend: products?.lowStockCount ? t.t("analyticsPage.snapshot.needsAttention") : t.t("analyticsPage.snapshot.healthy"), trendUp: !(products?.lowStockCount && products.lowStockCount > 0) },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-zinc-100 p-4">
              <p className="text-sm text-zinc-500">{item.title}</p>
              <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-zinc-900">{item.value}</p>
              <p className={`mt-1 text-xs font-semibold ${item.trendUp ? "text-emerald-600" : "text-rose-500"}`}>{item.trend}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
