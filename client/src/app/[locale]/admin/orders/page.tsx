"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { OrdersTable } from "@/components/admin/OrdersTable";
import { type OrderItem } from "@/components/admin/admin-data";
import { deleteAdminOrderApi, deleteAdminOrdersApi, getAdminOrdersApi } from "@/features/admin/api";
import type { AdminOrder } from "@/features/admin/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useScopedI18n } from "@/i18n/provider";
import { useCurrency } from "@/hooks/useCurrency";

const filters = ["all", "pending", "processing", "delivered", "cancelled"] as const;

export default function AdminOrdersPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const t = useScopedI18n("admin");
  const { formatFromBase } = useCurrency();
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("all");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const orders = await getAdminOrdersApi();
      if (Array.isArray(orders) && orders.length) {
        setItems(
          orders.map((order: AdminOrder) => ({
            id: String(order._id || "").slice(-8).toUpperCase(),
            rawId: order._id,
            customer: order?.shippingAddress?.fullName || t.t("shared.customer"),
            status: order.status === "paid" || order.status === "shipped" ? "processing" : order.status,
            total: formatFromBase(Number(order.total || 0)),
            date: order.createdAt
              ? new Date(order.createdAt).toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" })
              : "-",
          }))
        );
        return;
      }

      setItems([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.t("ordersPage.errors.load"));
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const clearOrders = async () => {
    const confirmed = window.confirm(t.t("ordersPage.confirmDeleteAll"));
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await deleteAdminOrdersApi();
      setItems([]);
      toast.success(t.t("ordersPage.deletedAll"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.t("ordersPage.errors.deleteAll"));
    } finally {
      setIsDeleting(false);
    }
  };

  const deleteSingleOrder = async (order: OrderItem) => {
    if (!order.rawId) return;

    const confirmed = window.confirm(t.t("ordersPage.confirmDeleteOne", { id: order.id }));
    if (!confirmed) return;

    try {
      await deleteAdminOrderApi(order.rawId);
      setItems((prev) => prev.filter((item) => item.rawId !== order.rawId));
      toast.success(t.t("ordersPage.deletedOne"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.t("ordersPage.errors.deleteOne"));
    }
  };

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const byFilter = activeFilter === "all" ? true : item.status.toLowerCase() === activeFilter;
      const bySearch = q
        ? item.id.toLowerCase().includes(q.toLowerCase()) || item.customer.toLowerCase().includes(q.toLowerCase())
        : true;
      return byFilter && bySearch;
    });
  }, [activeFilter, items, q]);

  useEffect(() => {
    setPage(1);
  }, [q, activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);
  const startItem = filtered.length === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, filtered.length);

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900">{t.t("ordersPage.title")}</h2>
            <p className="text-sm text-zinc-500">{t.t("ordersPage.subtitle")}</p>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.t("ordersPage.searchPlaceholder")} className="h-10 rounded-xl border-zinc-200 pl-9" />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => void clearOrders()}
            disabled={isDeleting}
            className="rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {isDeleting ? t.t("shared.deleting") : t.t("ordersPage.deleteAll")}
          </Button>
        </div>

        {error ? <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {filters.map((filter, index) => (
            <Button
              key={filter}
              variant="outline"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-xl border-zinc-200 ${activeFilter === filter || (index === 0 && activeFilter === "all") ? "bg-emerald-50 text-emerald-700" : "text-zinc-700"}`}
            >
              {t.t(`ordersPage.filters.${filter}`)}
            </Button>
          ))}
        </div>
      </section>

      {loading ? (
        <section className="rounded-2xl border border-emerald-100 bg-white p-8 text-center text-zinc-500 shadow-sm">{t.t("ordersPage.loading")}</section>
      ) : filtered.length === 0 ? (
        <section className="rounded-2xl border border-emerald-100 bg-white p-8 text-center text-zinc-500 shadow-sm">{t.t("ordersPage.empty")}</section>
      ) : (
        <>
          <OrdersTable orders={paginatedOrders} onDelete={deleteSingleOrder} />

          <section className="rounded-2xl border border-emerald-100 bg-white px-5 py-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-zinc-500">{startItem}-{endItem} / {filtered.length}</p>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-lg border-zinc-200"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                >
                  Prev
                </Button>

                {pageNumbers.map((pageNumber) => (
                  <Button
                    key={pageNumber}
                    type="button"
                    variant="outline"
                    size="sm"
                    className={`min-w-9 rounded-lg ${
                      pageNumber === page
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                        : "border-zinc-200 text-zinc-700"
                    }`}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-lg border-zinc-200"
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
