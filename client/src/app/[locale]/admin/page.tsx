"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  BarChart3,
  Boxes,
  ChartNoAxesCombined,
  ShoppingCart,
  Users,
  Wallet,
  AlertTriangle,
} from "lucide-react";

import { ActivityFeedCard } from "@/components/admin/ActivityFeedCard";
import { CategoryDistributionCard } from "@/components/admin/CategoryDistributionCard";
import { DashboardHeader } from "@/components/admin/DashboardHeader";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { RecentUsersCard } from "@/components/admin/RecentUsersCard";
import { RevenueChartCard } from "@/components/admin/RevenueChartCard";
import { ScheduleCard } from "@/components/admin/ScheduleCard";
import { StatCard } from "@/components/admin/StatCard";
import { TopProductsCard } from "@/components/admin/TopProductsCard";
import { WeeklyPerformanceCard } from "@/components/admin/WeeklyPerformanceCard";
import type { ActivityItem, OrderItem, ProductRow, StatItem, UserRow } from "@/components/admin/admin-data";
import {
  getAdminDashboardDataApi,
  getAdminDashboardApi,
  getAdminLowStockApi,
  getAdminOrdersOverviewApi,
  getAdminPendingActionsApi,
  getAdminPerformanceApi,
  getAdminRecentActivityApi,
  getAdminRecentUsersApi,
  getAdminSalesTrendApi,
  getAdminTopCategoriesApi,
  getAdminTopProductsApi,
} from "@/features/admin/api";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

const statIcons = [Wallet, ShoppingCart, ChartNoAxesCombined, Users, Boxes, BarChart3];
const categoryTones = ["bg-emerald-500", "bg-sky-500", "bg-violet-500", "bg-amber-500", "bg-cyan-500", "bg-rose-500"];

function formatPercent(value: number, precision = 2) {
  return `${Number(value || 0).toFixed(precision)}%`;
}

export default function AdminDashboardPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("admin");
  const [range, setRange] = useState<"7d" | "30d">("7d");
  const [reloadTick, setReloadTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState<StatItem[]>([]);
  const [chartData, setChartData] = useState<Array<{ name: string; revenue: number; orders: number }>>([]);
  const [overview, setOverview] = useState<Array<{ label: string; value: number; color: string }>>([]);
  const [dashboardOrders, setDashboardOrders] = useState<OrderItem[]>([]);
  const [dashboardProducts, setDashboardProducts] = useState<ProductRow[]>([]);
  const [dashboardUsers, setDashboardUsers] = useState<UserRow[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [categoryMix, setCategoryMix] = useState<Array<{ label: string; value: number; tone: string }>>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Array<{ id: string; name: string; category: string; stock: number }>>([]);
  const [actionItems, setActionItems] = useState<Array<{ title: string; at: string; tone?: "green" | "blue" | "amber" }>>([]);
  const [performance, setPerformance] = useState<{
    revenue: { value: number; growthPct: number };
    conversion: { value: number; deltaPct: number };
    catalogGrowth: { value: number; growthPct: number };
    customerBase: { value: number; growthPct: number };
  } | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const [summary, dashboard, trend, perf, topCategories, topProducts, lowStock, recentUsers, recentActivity, pendingActions, ordersOverview] = await Promise.all([
          getAdminDashboardApi(),
          getAdminDashboardDataApi(),
          getAdminSalesTrendApi(range),
          getAdminPerformanceApi(),
          getAdminTopCategoriesApi(),
          getAdminTopProductsApi(5),
          getAdminLowStockApi(15),
          getAdminRecentUsersApi(5),
          getAdminRecentActivityApi(8),
          getAdminPendingActionsApi(),
          getAdminOrdersOverviewApi(),
        ]);

        const trendPoints = Array.isArray(trend.points) && trend.points.length > 0
          ? trend.points
          : Array.from({ length: Math.max(trend.labels?.length || 0, trend.revenueSeries?.length || 0, trend.orderSeries?.length || 0) }).map((_, index) => ({
              date: "",
              name: trend.labels?.[index] || `D${index + 1}`,
              revenue: Number(trend.revenueSeries?.[index] || 0),
              orders: Number(trend.orderSeries?.[index] || 0),
            }));

        const trendRevenueDelta = Number(trend.revenueDeltaPct ?? perf.revenue.growthPct ?? 0);
        const trendOrdersDelta = Number(trend.ordersDeltaPct ?? perf.orders?.growthPct ?? 0);
        const salesDelta = Number(perf.sales?.growthPct ?? trendRevenueDelta);
        const conversionDelta = Number(perf.conversion.deltaPct ?? 0);

        setChartData(
          trendPoints.map((point) => ({
            name: point.name,
            revenue: Number(point.revenue || 0),
            orders: Number(point.orders || 0),
          }))
        );

        const totalRevenue = Number(summary.totalRevenue || 0);
        const totalSales = Number(summary.totalSales || 0);
        const totalOrders = Number(summary.totalOrders || 0);
        const totalUsers = Number(summary.totalUsers || summary.users || 0);
        const totalProducts = Number(summary.totalProducts || summary.products || 0);
        const completedOrders = Number(summary.completedOrders || 0);
        const processingOrders = Number(summary.processingOrders || 0);
        const lowStockCount = Number(summary.lowStockCount || 0);
        const conversionRate = Number(summary.conversionRate || 0);

        const trendOrders = trendPoints.map((point) => Math.max(1, Number(point.orders || 0)));
        const trendRevenue = trendPoints.map((point) => Math.max(1, Math.round(Number(point.revenue || 0) / 100)));

        setStats([
          {
            title: t.t("dashboardPage.kpis.totalSales"),
            value: formatFromBase(totalSales, undefined, { maximumFractionDigits: 0 }),
            trend: `${salesDelta >= 0 ? "+" : ""}${salesDelta.toFixed(2)}%`,
            trendUp: salesDelta >= 0,
            points: trendRevenue.length ? trendRevenue : [1],
          },
          {
            title: t.t("dashboardPage.kpis.orders"),
            value: totalOrders.toLocaleString(),
            trend: `${trendOrdersDelta >= 0 ? "+" : ""}${trendOrdersDelta.toFixed(2)}%`,
            trendUp: trendOrdersDelta >= 0,
            points: trendOrders.length ? trendOrders : [1],
          },
          {
            title: t.t("dashboardPage.kpis.revenue"),
            value: formatFromBase(totalRevenue, undefined, { maximumFractionDigits: 0 }),
            trend: `${trendRevenueDelta >= 0 ? "+" : ""}${trendRevenueDelta.toFixed(2)}%`,
            trendUp: trendRevenueDelta >= 0,
            points: trendRevenue.length ? trendRevenue : [1],
          },
          {
            title: t.t("dashboardPage.kpis.users"),
            value: totalUsers.toLocaleString(),
            trend: t.t("dashboardPage.kpis.usersTrend", { count: perf.customerBase.value }),
            trendUp: perf.customerBase.growthPct >= 0,
            points: trendOrders.length ? trendOrders : [1],
          },
          {
            title: t.t("dashboardPage.kpis.products"),
            value: totalProducts.toLocaleString(),
            trend: t.t("dashboardPage.kpis.productsTrend", { count: lowStockCount }),
            trendUp: lowStockCount === 0,
            points: trendOrders.length ? trendOrders : [1],
          },
          {
            title: t.t("dashboardPage.kpis.conversion"),
            value: formatPercent(conversionRate),
            trend: t.t("dashboardPage.kpis.conversionTrend", { value: `${conversionDelta >= 0 ? "+" : ""}${conversionDelta.toFixed(2)}` }),
            trendUp: conversionDelta >= 0,
            points: trendOrders.length ? trendOrders : [1],
          },
        ]);

        setOverview([
          { label: t.t("statuses.pending"), value: Number(ordersOverview.pending || 0), color: "bg-amber-400" },
          { label: t.t("statuses.processing"), value: Number(ordersOverview.processing || 0), color: "bg-sky-400" },
          { label: t.t("statuses.delivered"), value: Number(ordersOverview.delivered || 0), color: "bg-emerald-500" },
          { label: t.t("statuses.cancelled"), value: Number(ordersOverview.cancelled || 0), color: "bg-rose-400" },
        ]);

        setDashboardOrders(
          (Array.isArray(dashboard.recentOrders) ? dashboard.recentOrders : []).slice(0, 5).map((order) => ({
            id: String(order._id || "").slice(-8).toUpperCase(),
            rawId: order._id,
            customer: order?.shippingAddress?.fullName || t.t("shared.customer"),
            status: order.status === "paid" || order.status === "shipped" ? "processing" : (order.status as OrderItem["status"]),
            total: formatFromBase(Number(order.total || 0)),
            date: order.createdAt
              ? new Date(order.createdAt).toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" })
              : "-",
          }))
        );

        setDashboardProducts(
          (Array.isArray(topProducts.items) ? topProducts.items : []).map((product) => ({
            id: product.id,
            image: product.image || "/images/products/placeholder.png",
            name: product.name,
            category: product.category || t.t("shared.general"),
            price: formatFromBase(Number(product.price || 0)),
            stock: Number(product.stock || 0),
            status: product.status,
            sales: Number(product.totalSold || 0),
            revenue: formatFromBase(Number(product.revenue || 0), undefined, { maximumFractionDigits: 0 }),
          }))
        );

        setDashboardUsers(
          (Array.isArray(recentUsers.items) ? recentUsers.items : []).map((user) => ({
            id: user.id,
            name: user.name || t.t("usersPage.unknown"),
            email: user.email || "-",
            role: user.role === "admin" ? "Admin" : "Customer",
            joinedAt: user.createdAt
              ? new Date(user.createdAt).toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" })
              : "-",
            status: user.status || "active",
            avatar: user.avatarUrl || "",
          }))
        );

        setActivities(
          (Array.isArray(recentActivity.items) ? recentActivity.items : []).map((item) => ({
            id: item.id,
            title: item.title,
            detail: item.message,
            at: item.timestamp ? new Date(item.timestamp).toLocaleString(locale) : t.t("shared.now"),
            type: item.type,
            unread: Boolean(item.unread),
          }))
        );

        setCategoryMix(
          (Array.isArray(topCategories.items) ? topCategories.items : []).map((item, index) => ({
            label: item.name,
            value: Math.max(0, Number(item.percentageShare || 0)),
            tone: categoryTones[index % categoryTones.length],
          }))
        );

        setLowStockProducts(
          (Array.isArray(lowStock.items) ? lowStock.items : []).slice(0, 5).map((item) => ({
            id: item.id,
            name: item.name,
            category: item.category,
            stock: Number(item.stock || 0),
          }))
        );

        setActionItems(
          (Array.isArray(pendingActions.items) ? pendingActions.items : []).map((item) => ({
            title: item.title,
            at: t.t("dashboardPage.pendingOpen", { count: Number(item.value || 0) }),
            tone: item.tone,
          }))
        );

        setPerformance({
          revenue: { value: Number(perf.revenue.value || 0), growthPct: Number(perf.revenue.growthPct || 0) },
          conversion: { value: Number(perf.conversion.value || 0), deltaPct: Number(perf.conversion.deltaPct || 0) },
          catalogGrowth: { value: Number(perf.catalogGrowth.value || 0), growthPct: Number(perf.catalogGrowth.growthPct || 0) },
          customerBase: { value: Number(perf.customerBase.value || 0), growthPct: Number(perf.customerBase.growthPct || 0) },
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : t.t("dashboardPage.errors.load"));
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [range, reloadTick]);

  const totalOverviewValue = useMemo(() => overview.reduce((sum, item) => sum + Number(item.value || 0), 0), [overview]);
  const fulfilledRatio = useMemo(() => {
    if (totalOverviewValue <= 0) return 0;
    const delivered = Number(overview.find((item) => item.label === t.t("statuses.delivered"))?.value || 0);
    return Math.round((delivered / totalOverviewValue) * 100);
  }, [overview, t, totalOverviewValue]);
  const weeklyBars = useMemo(() => chartData.map((point) => Math.max(1, Math.round(Number(point.orders || 0)))), [chartData]);

  return (
    <div className="space-y-6 pb-10">
      <DashboardHeader />

      {error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setReloadTick((value) => value + 1)}
            className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
          >
            {t.t("shared.retry")}
          </button>
        </div>
      ) : null}

      {loading ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 9 }).map((_, index) => (
            <div key={index} className="h-40 animate-pulse rounded-2xl border border-emerald-100 bg-white" />
          ))}
        </section>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat, index) => (
              <StatCard key={stat.title} {...stat} icon={statIcons[index]} />
            ))}
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
            <RevenueChartCard data={chartData} range={range} onRangeChange={setRange} />

            <div className="grid gap-6">
              <WeeklyPerformanceCard
                title={t.t("dashboardPage.orderMomentum")}
                subtitle={t.t("dashboardPage.orderMomentumSubtitle")}
                value={t.t("dashboardPage.orderMomentumValue", { count: overview.find((item) => item.label === t.t("statuses.delivered"))?.value || 0 })}
                trend={t.t("dashboardPage.fulfillment", { value: fulfilledRatio })}
                bars={weeklyBars.length > 0 ? weeklyBars : [1, 1, 1, 1, 1, 1, 1]}
              />

              <ScheduleCard items={actionItems} title={t.t("pendingActions")} subtitle={t.t("dashboardPage.pendingActionsSubtitle")} />
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{t.t("analyticsPage.performanceComparison")}</h3>
                <span className="rounded-lg bg-zinc-50 px-2.5 py-1 text-xs text-zinc-500">{t.t("analyticsPage.monthOverMonth")}</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <article className="rounded-xl border border-zinc-100 bg-zinc-50/60 p-4">
                  <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">{t.t("analyticsPage.revenue")}</p>
                  <p className="mt-1 text-2xl font-semibold text-zinc-900">{formatFromBase(performance?.revenue.value || 0, undefined, { maximumFractionDigits: 0 })}</p>
                  <p className={`mt-1 text-sm ${(performance?.revenue.growthPct || 0) >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                    {t.t("analyticsPage.revenueGrowth", { value: `${(performance?.revenue.growthPct || 0) >= 0 ? "+" : ""}${(performance?.revenue.growthPct || 0).toFixed(2)}` })}
                  </p>
                </article>
                <article className="rounded-xl border border-zinc-100 bg-zinc-50/60 p-4">
                  <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">{t.t("analyticsPage.conversion")}</p>
                  <p className="mt-1 text-2xl font-semibold text-zinc-900">{formatPercent(performance?.conversion.value || 0)}</p>
                  <p className={`mt-1 text-sm ${(performance?.conversion.deltaPct || 0) >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                    {t.t("analyticsPage.conversionPts", { value: `${(performance?.conversion.deltaPct || 0) >= 0 ? "+" : ""}${(performance?.conversion.deltaPct || 0).toFixed(2)}` })}
                  </p>
                </article>
                <article className="rounded-xl border border-zinc-100 bg-zinc-50/60 p-4">
                  <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">{t.t("analyticsPage.catalogGrowth")}</p>
                  <p className="mt-1 text-2xl font-semibold text-zinc-900">{performance?.catalogGrowth.value || 0}</p>
                  <p className={`mt-1 text-sm ${(performance?.catalogGrowth.growthPct || 0) >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                    {(performance?.catalogGrowth.growthPct || 0) >= 0 ? "+" : ""}{(performance?.catalogGrowth.growthPct || 0).toFixed(2)}%
                  </p>
                </article>
                <article className="rounded-xl border border-zinc-100 bg-zinc-50/60 p-4">
                  <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">{t.t("analyticsPage.customerBase")}</p>
                  <p className="mt-1 text-2xl font-semibold text-zinc-900">{performance?.customerBase.value || 0}</p>
                  <p className={`mt-1 text-sm ${(performance?.customerBase.growthPct || 0) >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                    {(performance?.customerBase.growthPct || 0) >= 0 ? "+" : ""}{(performance?.customerBase.growthPct || 0).toFixed(2)}%
                  </p>
                </article>
              </div>
            </div>

            <div className="grid auto-rows-fr gap-6 sm:grid-cols-2">
              <CategoryDistributionCard items={categoryMix} />

              <div className="flex h-full min-h-80 flex-col rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{t.t("dashboardPage.lowStockAlerts")}</h3>
                  <span className="inline-flex items-center rounded-lg border border-amber-100 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    {t.t("dashboardPage.flagged", { count: lowStockProducts.length })}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {lowStockProducts.length > 0 ? (
                    lowStockProducts.map((product) => (
                      <article
                        key={product.id}
                        className="grid min-h-16.5 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-zinc-100 px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold leading-5 text-zinc-900">{product.name}</p>
                          <p className="truncate text-xs leading-4 text-zinc-500">{product.category}</p>
                        </div>
                        <div className="inline-flex items-center gap-1 rounded-lg border border-amber-100 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {t.t("dashboardPage.stockLeft", { count: product.stock })}
                        </div>
                      </article>
                    ))
                  ) : (
                    <p className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-4 text-sm text-zinc-500">{t.t("dashboardPage.inventoryHealthy")}</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="grid auto-rows-fr gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(320px,1.15fr)]">
            <TopProductsCard products={dashboardProducts} />
            <RecentUsersCard users={dashboardUsers} />
            <ActivityFeedCard items={activities} />
          </section>

          <section className="rounded-2xl border border-(--gm-border-soft) bg-white p-2 shadow-(--gm-shadow-sm)">
            {dashboardOrders.length > 0 ? (
              <OrdersTable orders={dashboardOrders} />
            ) : (
              <div className="px-4 py-6 text-sm text-zinc-500">{t.t("dashboardPage.noRecentOrders")}</div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
