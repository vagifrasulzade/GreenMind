"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Container from "@/components/layout/Container";
import { getOrders } from "@/features/orders/api";
import { useScopedI18n } from "@/i18n/provider";

export default function OrdersPage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  const t = useScopedI18n("ordersPage");
  const [orders, setOrders] = useState<Array<{ _id: string; status: string }>>([]);
  useEffect(() => {
    getOrders().then(setOrders);
  }, []);

  return (
    <Container>
      <div className="py-10">
        <h1 className="text-3xl font-bold">{t.t("title")}</h1>
        <div className="mt-4 space-y-3">
          {orders.length === 0 ? <p className="text-sm text-gray-600">{t.t("empty")}</p> : null}
          {orders.map((o) => (
            <Link key={o._id} href={`/${locale}/orders/${o._id}`} className="block rounded bg-white p-4">
              <p className="font-medium">{t.t("orderPrefix", { id: o._id.slice(-6) })}</p>
              <p className="text-sm text-gray-600">{t.t("status", { status: o.status })}</p>
            </Link>
          ))}
        </div>
      </div>
    </Container>
  );
}
