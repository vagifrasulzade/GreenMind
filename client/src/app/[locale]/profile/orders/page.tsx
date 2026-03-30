"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/axios";
import { AccountSectionHeader } from "@/components/account/account-section-header";
import { OrdersList, type OrderRow } from "@/components/sections/orders-list";
import { useScopedI18n } from "@/i18n/provider";

export default function ProfileOrdersPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const t = useScopedI18n("dashboard");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get<OrderRow[]>("/orders");
        if (!cancelled) setOrders(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setOrders([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      <AccountSectionHeader title={t.t("orders")} description={t.t("ordersPageDescription")} />
      <OrdersList locale={locale} orders={orders} loading={loading} />
    </div>
  );
}
