"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Package } from "lucide-react";
import Container from "@/components/layout/Container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getOrderById } from "@/features/orders/api";
import { useCurrency } from "@/hooks/useCurrency";

type OrderDetailItem = {
  product?: { _id?: string; slug?: string; name?: string; image?: string; images?: string[] } | null;
  variantId?: string;
  size?: string;
  sku?: string;
  name?: string;
  image?: string;
  price?: number;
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
    email?: string;
    phone?: string;
    street?: string;
    city?: string;
    zip?: string;
    country?: string;
  };
  items: OrderDetailItem[];
  subtotal?: number;
  shippingFee?: number;
  discount?: number;
  total?: number;
  tracking?: {
    trackingNumber?: string;
    timeline?: Array<{ status?: string; note?: string; location?: string; timestamp?: string }>;
  } | null;
};

const statusTone: Record<string, string> = {
  pending: "bg-zinc-100 text-zinc-700",
  paid: "bg-emerald-100 text-emerald-700",
  processing: "bg-amber-100 text-amber-700",
  shipped: "bg-sky-100 text-sky-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700",
};

const statusLabel: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams<{ locale: string; id: string }>();
  const locale = params?.locale || "en";
  const orderId = params?.id || "";
  const { formatFromBase } = useCurrency();

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!orderId || orderId === "undefined" || orderId === "null") {
        if (!cancelled) {
          setLoading(false);
          setNotFound(true);
        }
        return;
      }

      setLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const data = (await getOrderById(orderId)) as OrderDetail;
        if (!cancelled) {
          setOrder(data && data._id ? data : null);
          setNotFound(!data || !data._id);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Could not load order";
        if (!cancelled) {
          setOrder(null);
          if (/unauthorized|invalid token/i.test(message)) {
            const next = encodeURIComponent(`/${locale}/orders/${orderId}`);
            router.replace(`/${locale}/auth/login?next=${next}`);
            return;
          }
          if (/not found/i.test(message)) {
            setNotFound(true);
            setError(null);
          } else {
            setError(message);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [orderId, locale, router]);

  if (loading) {
    return (
      <Container>
        <div className="py-10">
          <div className="mb-4 h-8 w-64 animate-pulse rounded bg-zinc-200" />
          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5">
            <div className="h-5 w-40 animate-pulse rounded bg-zinc-100" />
            <div className="h-4 w-72 animate-pulse rounded bg-zinc-100" />
            <div className="h-28 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
      </Container>
    );
  }

  if (notFound) {
    return (
      <Container>
        <div className="py-10">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-center">
            <p className="text-lg font-semibold text-zinc-900">Order not found</p>
            <p className="mt-2 text-sm text-zinc-600">This order does not exist or you do not have access to it.</p>
            <Button asChild variant="outline" className="mt-4 rounded-xl">
              <Link href={`/${locale}/profile/orders`}>Back to orders</Link>
            </Button>
          </div>
        </div>
      </Container>
    );
  }

  if (error || !order) {
    return (
      <Container>
        <div className="py-10">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Failed to load order details</p>
                <p className="mt-1 text-sm">{error || "Unexpected error occurred."}</p>
              </div>
            </div>
            <Button asChild variant="outline" className="mt-4 rounded-xl border-rose-300 bg-white text-rose-700 hover:bg-rose-100">
              <Link href={`/${locale}/profile/orders`}>Back to orders</Link>
            </Button>
          </div>
        </div>
      </Container>
    );
  }

  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
    : "-";
  const trackingNumber = order.tracking?.trackingNumber || order.trackingNumber || "";
  const paymentStatus = ["paid", "processing", "shipped", "delivered"].includes(order.status) ? "Paid" : "Pending";

  return (
    <Container>
      <div className="space-y-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline" className="rounded-xl">
            <Link href={`/${locale}/profile/orders`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to orders
            </Link>
          </Button>
        </div>

        <section className="rounded-2xl border border-[#e8f2ee] bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#163c31]">Order #{order._id.slice(-8).toUpperCase()}</h1>
              <p className="mt-1 text-sm text-[#56756c]">Placed on {orderDate}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge className={statusTone[String(order.status || "pending").toLowerCase()] || statusTone.pending}>
                {statusLabel[String(order.status || "pending").toLowerCase()] || order.status}
              </Badge>
              <Badge variant="outline" className="rounded-full border-[#d6e8e3] bg-[#f8fcfa] text-[#2f5d4f]">
                Payment: {paymentStatus}
              </Badge>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-[#e8f2ee] bg-[#f9fdfb] p-3">
              <p className="text-xs text-[#5e8378]">Payment method</p>
              <p className="mt-1 text-sm font-semibold text-[#163c31]">{String(order.paymentMethod || "cod").toUpperCase()}</p>
            </div>
            <div className="rounded-xl border border-[#e8f2ee] bg-[#f9fdfb] p-3">
              <p className="text-xs text-[#5e8378]">Tracking number</p>
              <p className="mt-1 text-sm font-semibold text-[#163c31]">{trackingNumber || "Not assigned"}</p>
            </div>
            <div className="rounded-xl border border-[#e8f2ee] bg-[#f9fdfb] p-3">
              <p className="text-xs text-[#5e8378]">Total amount</p>
              <p className="mt-1 text-sm font-semibold text-[#163c31]">{formatFromBase(Number(order.total || 0))}</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e8f2ee] bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-[#163c31]">Shipping address</h2>
          {order.shippingAddress ? (
            <div className="mt-3 grid gap-1 text-sm text-[#45695e]">
              <p className="font-medium text-[#163c31]">{order.shippingAddress.fullName || "-"}</p>
              <p>{order.shippingAddress.street || "-"}</p>
              <p>
                {[order.shippingAddress.city, order.shippingAddress.zip].filter(Boolean).join(", ") || "-"}
              </p>
              <p>{order.shippingAddress.country || "-"}</p>
              <p>{order.shippingAddress.phone || "-"}</p>
              <p>{order.shippingAddress.email || "-"}</p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[#56756c]">Shipping address not available.</p>
          )}
        </section>

        <section className="rounded-2xl border border-[#e8f2ee] bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-[#163c31]">Order items</h2>
          {!Array.isArray(order.items) || order.items.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#d6e8e3] bg-[#f9fdfb] p-6 text-center text-sm text-[#56756c]">
              <Package className="mx-auto mb-2 h-6 w-6 text-[#8fb8ab]" />
              No items found in this order.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {order.items.map((item, index) => {
                const unitPrice = Number(item.price || 0);
                const quantity = Number(item.quantity || 0);
                const lineTotal = unitPrice * quantity;
                const image = item.image || item.product?.image || item.product?.images?.[0] || "";
                const name = item.name || item.product?.name || "Product";

                return (
                  <div key={`${order._id}-${index}`} className="flex flex-col gap-3 rounded-xl border border-[#e8f2ee] bg-[#fcfefd] p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-16 w-16 overflow-hidden rounded-lg border border-[#dcebe6] bg-[#eef6f2]">
                        {image ? (
                          <img src={image} alt={name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="grid h-full w-full place-items-center text-xs text-[#6f988a]">No image</div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-[#163c31]">{name}</p>
                        <p className="text-sm text-[#56756c]">Variant: {item.size || "Default"}</p>
                        <p className="text-sm text-[#56756c]">Qty: {quantity}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-[#56756c]">{formatFromBase(unitPrice)} each</p>
                      <p className="font-semibold text-[#163c31]">{formatFromBase(lineTotal)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#e8f2ee] bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-[#163c31]">Order summary</h2>
            <div className="mt-4 space-y-2 text-sm text-[#45695e]">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span>{formatFromBase(Number(order.subtotal || 0))}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span>{formatFromBase(Number(order.shippingFee || 0))}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Discount</span>
                <span>-{formatFromBase(Number(order.discount || 0))}</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#e2eee9] pt-3 font-semibold text-[#163c31]">
                <span>Total</span>
                <span>{formatFromBase(Number(order.total || 0))}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e8f2ee] bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-[#163c31]">Tracking info</h2>
            {order.tracking?.timeline && order.tracking.timeline.length > 0 ? (
              <div className="mt-4 space-y-2">
                {order.tracking.timeline
                  .slice()
                  .reverse()
                  .slice(0, 5)
                  .map((entry, idx) => (
                    <div key={`${entry.timestamp || idx}-${idx}`} className="rounded-xl border border-[#e8f2ee] bg-[#f9fdfb] p-3 text-sm text-[#45695e]">
                      <p className="font-medium text-[#163c31]">{entry.status || "Update"}</p>
                      <p>{entry.note || "Status updated"}</p>
                      <p className="text-xs text-[#6c9084]">
                        {[entry.location, entry.timestamp ? new Date(entry.timestamp).toLocaleString() : ""].filter(Boolean).join(" • ") || "-"}
                      </p>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#56756c]">Tracking timeline not available yet.</p>
            )}
          </div>
        </section>
      </div>
    </Container>
  );
}
