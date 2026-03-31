"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Home,
  MapPin,
  Package,
  ReceiptText,
  ShoppingBag,
  Truck,
} from "lucide-react";

import Container from "@/components/layout/Container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getOrderById } from "@/features/orders/api";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

type OrderDetailItem = {
  quantity?: number;
};

type OrderDetail = {
  _id: string;
  status: string;
  paymentMethod?: string;
  trackingNumber?: string;
  createdAt?: string;
  shippingAddress?: {
    fullName?: string;
    city?: string;
    country?: string;
    street?: string;
    zip?: string;
  };
  items: OrderDetailItem[];
  shippingFee?: number;
  total?: number;
};

const statusTone: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  paid: "bg-emerald-100 text-emerald-700",
  processing: "bg-sky-100 text-sky-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700",
};

function normalizePaymentMethod(value?: string, t?: { t: (key: string) => string }): string {
  const raw = String(value || "cod").toLowerCase();
  if (raw === "cod") return t ? t.t("paymentMethodCod") : "Cash on delivery";
  if (raw.startsWith("card")) return t ? t.t("paymentMethodCard") : "Card payment";
  return raw.toUpperCase();
}

function getEstimatedDelivery(orderDate?: string): string {
  const base = orderDate ? new Date(orderDate) : new Date();
  const start = new Date(base);
  const end = new Date(base);
  start.setDate(start.getDate() + 3);
  end.setDate(end.getDate() + 6);

  const startLabel = start.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const endLabel = end.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `${startLabel} - ${endLabel}`;
}

export default function CheckoutSuccessPage() {
  const t = useScopedI18n("orderSuccess");
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const searchParams = useSearchParams();
  const { formatFromBase } = useCurrency();

  const orderId = useMemo(() => String(searchParams.get("orderId") || "").trim(), [searchParams]);
  const trackingParam = useMemo(() => String(searchParams.get("tracking") || "").trim(), [searchParams]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderDetail | null>(null);

  useEffect(() => {
    try {
      if (typeof window === "undefined") return;
      const raw = window.sessionStorage.getItem("gm:last-order");
      if (!raw) return;

      const snapshot = JSON.parse(raw) as OrderDetail;
      if (!snapshot || !snapshot._id) return;

      if (orderId && String(snapshot._id) !== orderId) return;
      setOrder(snapshot);
      setLoading(false);
    } catch {
      // Ignore corrupted snapshot and continue with API fetch.
    }
  }, [orderId]);

  useEffect(() => {
    let cancelled = false;

    const loadOrder = async () => {
      if (!orderId) {
        if (!cancelled) {
          setLoading(false);
          setError(t.t("orderReferenceMissing"));
        }
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const data = (await getOrderById(orderId)) as OrderDetail;
        if (!cancelled) {
          if (!data?._id) {
            setError(t.t("orderDetailsUnavailable"));
            setOrder(null);
          } else {
            setOrder(data);
          }
        }
      } catch (e) {
        if (!cancelled) {
          const message = e instanceof Error ? e.message : t.t("couldNotLoadOrderDetails");
          if (/unauthorized|invalid token/i.test(message)) {
            // Do not force login on success page; keep checkout-complete experience.
            setError(null);
            return;
          }
          setError(message);
          setOrder((prev) => prev ?? null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadOrder();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const createdAt = order?.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })
    : "-";

  const itemsCount = Array.isArray(order?.items)
    ? order.items.reduce((sum, item) => sum + Math.max(0, Number(item.quantity || 0)), 0)
    : 0;

  const paymentStatus = ["paid", "processing", "shipped", "delivered"].includes(String(order?.status || "").toLowerCase())
    ? t.t("paid")
    : t.t("pending");

  const shippingSummary = order?.shippingAddress
    ? [
        order.shippingAddress.fullName,
        order.shippingAddress.city,
        order.shippingAddress.country,
      ]
        .filter(Boolean)
        .join(" • ")
    : t.t("notAvailable");

  const safeTrackingNumber = String(order?.trackingNumber || trackingParam || "").trim();
  const safeOrderId = String(order?._id || orderId || "").trim();
  const viewOrderHref = safeTrackingNumber ? `/${locale}/tracking/${safeTrackingNumber}` : `/${locale}/orders/${safeOrderId}`;
  const viewOrderLabel = safeTrackingNumber ? t.t("trackOrder") : t.t("viewOrder");

  return (
    <main className="bg-[radial-gradient(65rem_26rem_at_85%_-5%,#d9f5ec_0%,transparent_55%),linear-gradient(180deg,#f8fcfa_0%,#f3faf7_100%)]">
      <Container>
        <div className="py-10 sm:py-12 lg:py-14">
          <section className="relative overflow-hidden rounded-3xl border border-[#d8ebe5] bg-white/95 p-6 shadow-[0_25px_70px_-40px_rgba(16,82,62,0.35)] backdrop-blur sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#d8f3ea] blur-2xl" />
            <div className="relative">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#cde8df] bg-[#effaf6] px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#1d6e57]">
                <CheckCircle2 className="h-4 w-4" />
                {t.t("paymentConfirmed")}
              </div>

              <h1 className="text-3xl font-black tracking-[-0.02em] text-[#163c31] sm:text-4xl">{t.t("title")}</h1>
              <p className="mt-2 max-w-2xl text-sm text-[#52766b] sm:text-base">
                {t.t("subtitle")}
              </p>

              {loading ? (
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-20 animate-pulse rounded-2xl border border-[#e5f0ec] bg-[#f6fbf9]" />
                  ))}
                </div>
              ) : error ? (
                <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
              ) : (
                <>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-[#e3efeb] bg-[#f7fcfa] p-4">
                      <p className="text-xs uppercase tracking-widest text-[#5d8074]">{t.t("orderNumber")}</p>
                      <p className="mt-1 text-sm font-semibold text-[#163c31]">#{safeOrderId.slice(-8).toUpperCase()}</p>
                    </div>
                    <div className="rounded-2xl border border-[#e3efeb] bg-[#f7fcfa] p-4">
                      <p className="text-xs uppercase tracking-widest text-[#5d8074]">{t.t("orderDate")}</p>
                      <p className="mt-1 text-sm font-semibold text-[#163c31]">{createdAt}</p>
                    </div>
                    <div className="rounded-2xl border border-[#e3efeb] bg-[#f7fcfa] p-4">
                      <p className="text-xs uppercase tracking-widest text-[#5d8074]">{t.t("totalAmount")}</p>
                      <p className="mt-1 text-sm font-semibold text-[#163c31]">{formatFromBase(Number(order?.total || 0))}</p>
                    </div>
                    <div className="rounded-2xl border border-[#e3efeb] bg-[#f7fcfa] p-4">
                      <p className="text-xs uppercase tracking-widest text-[#5d8074]">{t.t("paymentStatus")}</p>
                      <Badge className={statusTone[String(order?.status || "pending").toLowerCase()] || statusTone.pending}>{paymentStatus}</Badge>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto]">
                    <div className="rounded-2xl border border-[#dcece7] bg-[#fbfefd] p-4">
                      <h2 className="text-sm font-semibold text-[#163c31]">{t.t("compactSummary")}</h2>
                      <div className="mt-3 grid gap-2 text-sm text-[#4b6f64] sm:grid-cols-2">
                        <p className="inline-flex items-center gap-2"><ReceiptText className="h-4 w-4 text-[#2f7c65]" />{t.t("orderIdLabel")}: {safeOrderId}</p>
                        <p className="inline-flex items-center gap-2"><Package className="h-4 w-4 text-[#2f7c65]" />{t.t("itemsLabel")}: {itemsCount}</p>
                        <p className="inline-flex items-center gap-2"><CreditCard className="h-4 w-4 text-[#2f7c65]" />{normalizePaymentMethod(order?.paymentMethod, t)}</p>
                        <p className="inline-flex items-center gap-2"><Truck className="h-4 w-4 text-[#2f7c65]" />{t.t("estimatedDelivery")}: {getEstimatedDelivery(order?.createdAt)}</p>
                      </div>

                      <div className="mt-3 rounded-xl border border-[#e4f0ec] bg-white p-3 text-sm text-[#45695e]">
                        <p className="inline-flex items-center gap-2 font-medium text-[#163c31]"><MapPin className="h-4 w-4 text-[#2f7c65]" />{t.t("shippingDestination")}</p>
                        <p className="mt-1">{shippingSummary}</p>
                        {order?.shippingAddress?.street ? <p className="text-xs text-[#6f8f84]">{order.shippingAddress.street}{order.shippingAddress.zip ? `, ${order.shippingAddress.zip}` : ""}</p> : null}
                      </div>

                      {safeTrackingNumber ? (
                        <p className="mt-3 text-xs text-[#5b7f73]">{t.t("trackingNumber")}: <span className="font-semibold text-[#1e5f4c]">{safeTrackingNumber}</span></p>
                      ) : null}
                    </div>

                    <div className="rounded-2xl border border-[#dcece7] bg-white p-4 text-sm text-[#4f7368] lg:w-72">
                      <p className="inline-flex items-center gap-2 font-semibold text-[#163c31]"><CalendarClock className="h-4 w-4 text-[#2f7c65]" />{t.t("nextTitle")}</p>
                      <ul className="mt-2 space-y-2 text-xs leading-5 text-[#5b7f73]">
                        <li>{t.t("nextStep1")}</li>
                        <li>{t.t("nextStep2")}</li>
                        <li>{t.t("nextStep3")}</li>
                      </ul>
                    </div>
                  </div>
                </>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild className="h-11 rounded-xl bg-[#1e6f58] px-4 text-white! hover:bg-[#165744] hover:text-white! [&_svg]:text-white!" disabled={!safeOrderId && !safeTrackingNumber}>
                  <Link href={viewOrderHref} className="text-white!">
                    {viewOrderLabel}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-11 rounded-xl border-[#d2e7e0] bg-white text-[#17493c] hover:bg-[#f2fbf8]">
                  <Link href={`/${locale}/products`}>
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    {t.t("continueShopping")}
                  </Link>
                </Button>
                <Button asChild variant="ghost" className="h-11 rounded-xl text-[#1c5d4b] hover:bg-[#effaf6]">
                  <Link href={`/${locale}`}>
                    <Home className="mr-2 h-4 w-4" />
                    {t.t("backHome")}
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}
