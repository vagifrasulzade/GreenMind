"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarClock, Mail, MapPin, Phone, ShoppingBag, Wallet } from "lucide-react";

import { StatusBadge } from "@/components/admin/StatusBadge";
import { getAdminUserByIdApi } from "@/features/admin/api";
import type { AdminCustomerDetail } from "@/features/admin/types";
import { Button } from "@/components/ui/button";
import { localizedPath } from "@/lib/routes";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

function formatDate(value: string | null | undefined, locale: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString(locale || "en", { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminCustomerDetailPage() {
  const params = useParams<{ locale: string; id: string }>();
  const locale = params?.locale;
  const id = params?.id;
  const idIsValid = typeof id === "string" && OBJECT_ID_REGEX.test(id);
  const [data, setData] = useState<AdminCustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("admin");

  useEffect(() => {
    if (!idIsValid || !id) {
      setData(null);
      setLoading(false);
      setError(t.t("customerDetailPage.errors.invalidId"));
      return;
    }

    let mounted = true;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getAdminUserByIdApi(id);
        if (!mounted) return;
        setData(response);
      } catch (err) {
        if (!mounted) return;
        setData(null);
        setError(err instanceof Error ? err.message : t.t("customerDetailPage.errors.load"));
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [id, idIsValid, t]);

  const summary = useMemo(() => {
    const stats = data?.stats;
    return {
      totalOrders: stats?.totalOrders || 0,
      totalSpent: stats?.totalSpent || 0,
      lastOrderAt: formatDate(stats?.lastOrderAt || undefined, t.locale),
    };
  }, [data, t.locale]);

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{t.t("customerDetailPage.badge")}</p>
            <h2 className="text-2xl font-bold text-zinc-900">{loading ? t.t("customerDetailPage.loadingCustomer") : data?.user.name || t.t("shared.customer")}</h2>
            <p className="text-sm text-zinc-500">{t.t("customerDetailPage.subtitle")}</p>
          </div>
          <Button asChild variant="outline" className="rounded-xl border-zinc-200">
            <Link href={localizedPath(locale, "admin", "customers")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t.t("customerDetailPage.backToCustomers")}
            </Link>
          </Button>
        </div>
      </section>

      {loading ? (
        <section className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-zinc-100" />
          ))}
        </section>
      ) : error ? (
        <section className="rounded-2xl border border-rose-100 bg-rose-50 p-6 text-sm text-rose-700 shadow-sm">
          <p>{error}</p>
          <div className="mt-3">
            <Button asChild variant="outline" size="sm" className="rounded-lg border-rose-200 bg-white text-rose-700 hover:bg-rose-50">
              <Link href={localizedPath(locale, "admin", "customers")}>{t.t("customerDetailPage.backToCustomers")}</Link>
            </Button>
          </div>
        </section>
      ) : !data ? (
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 shadow-sm">
          {t.t("customerDetailPage.notFound")}
        </section>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{t.t("customerDetailPage.totalOrders")}</p>
              <p className="text-2xl font-bold text-zinc-900">{summary.totalOrders}</p>
              <p className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                <ShoppingBag className="h-3.5 w-3.5" />
                {t.t("customerDetailPage.totalOrdersHint")}
              </p>
            </article>
            <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{t.t("customerDetailPage.totalSpent")}</p>
              <p className="text-2xl font-bold text-zinc-900">{formatFromBase(summary.totalSpent)}</p>
              <p className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                <Wallet className="h-3.5 w-3.5" />
                {t.t("customerDetailPage.totalSpentHint")}
              </p>
            </article>
            <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{t.t("customerDetailPage.lastOrder")}</p>
              <p className="text-2xl font-bold text-zinc-900">{summary.lastOrderAt}</p>
              <p className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                <CalendarClock className="h-3.5 w-3.5" />
                {t.t("customerDetailPage.lastOrderHint")}
              </p>
            </article>
          </section>

          <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <article className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-900">{t.t("customerDetailPage.accountDetails")}</h3>
              <div className="mt-4 space-y-3 text-sm">
                <p className="flex items-center gap-2 text-zinc-700">
                  <Mail className="h-4 w-4 text-zinc-400" />
                  {data.user.email || "-"}
                </p>
                <p className="flex items-center gap-2 text-zinc-700">
                  <Phone className="h-4 w-4 text-zinc-400" />
                  {data.user.phone || t.t("customerDetailPage.noPhone")}
                </p>
                <p className="flex items-center gap-2 text-zinc-700">
                  <MapPin className="h-4 w-4 text-zinc-400" />
                  {[data.user.city, data.user.country].filter(Boolean).join(", ") || t.t("customerDetailPage.noLocation")}
                </p>
                <p className="text-zinc-500">{t.t("customerDetailPage.joined")}: {formatDate(data.user.createdAt, t.locale)}</p>
              </div>
            </article>

            <article className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-900">{t.t("customerDetailPage.savedAddresses")}</h3>
              <div className="mt-4 space-y-3">
                {data.addresses.length === 0 ? (
                  <p className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2 text-sm text-zinc-500">{t.t("customerDetailPage.noAddresses")}</p>
                ) : (
                  data.addresses.map((address) => (
                    <div key={address.id} className="rounded-xl border border-zinc-100 bg-zinc-50 p-3 text-sm">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <p className="font-semibold text-zinc-900">{address.label || t.t("customerDetailPage.address")}</p>
                        {address.isDefault ? <StatusBadge status="active" /> : null}
                      </div>
                      <p className="text-zinc-600">{address.fullName}</p>
                      <p className="text-zinc-600">{address.phone || "-"}</p>
                      <p className="text-zinc-600">{[address.line1, address.line2, address.city, address.state, address.zip, address.country].filter(Boolean).join(", ")}</p>
                    </div>
                  ))
                )}
              </div>
            </article>
          </section>

          <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-zinc-900">{t.t("customerDetailPage.recentOrders")}</h3>
            <div className="mt-4 space-y-3">
              {data.recentOrders.length === 0 ? (
                <p className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2 text-sm text-zinc-500">{t.t("customerDetailPage.noOrders")}</p>
              ) : (
                data.recentOrders.map((order) => (
                  <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 bg-zinc-50 px-4 py-3">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-zinc-900">{t.t("customerDetailPage.orderNumber", { id: order.id.slice(-6).toUpperCase() })}</p>
                      <p className="text-xs text-zinc-500">{t.t("customerDetailPage.orderItemsDate", { count: order.itemsCount, date: formatDate(order.createdAt, t.locale) })}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={order.status} />
                      <p className="text-sm font-semibold text-zinc-900">{formatFromBase(order.total)}</p>
                      <Button asChild variant="ghost" size="sm" className="h-8 rounded-lg px-3">
                        <Link href={localizedPath(locale, "admin", "orders", order.id)}>{t.t("shared.open")}</Link>
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
