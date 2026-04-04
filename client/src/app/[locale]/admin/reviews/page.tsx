"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageSquareMore, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { deleteAdminReviewApi, getAdminReviewsApi, updateAdminReviewStatusApi, type AdminReview } from "@/features/admin/api";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useScopedI18n } from "@/i18n/provider";

export default function AdminReviewsPage() {
  const t = useScopedI18n("admin");
  const [items, setItems] = useState<AdminReview[]>([]);
  const [status, setStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminReviewsApi(status);
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : t.t("reviewsPage.errors.load");
      setError(msg);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = async (id: string, nextStatus: "approved" | "rejected" | "pending") => {
    try {
      await updateAdminReviewStatusApi(id, nextStatus);
      toast.success(t.t("reviewsPage.statusUpdated", { status: t.t(`reviewsPage.filters.${nextStatus}`) }));
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("reviewsPage.errors.update"));
    }
  };

  const removeReview = async (id: string) => {
    const confirmed = window.confirm(t.t("reviewsPage.confirmDelete"));
    if (!confirmed) return;
    try {
      await deleteAdminReviewApi(id);
      toast.success(t.t("reviewsPage.deleted"));
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("reviewsPage.errors.delete"));
    }
  };

  const pendingCount = useMemo(() => items.filter((item) => item.status === "pending").length, [items]);

  useEffect(() => {
    setPage(1);
  }, [status]);

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const paginatedItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  }, [items, page]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);
  const startItem = items.length === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, items.length);

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{t.t("reviewsPage.badge")}</p>
        <h2 className="text-2xl font-bold text-zinc-900">{t.t("reviewsPage.title")}</h2>
        <p className="text-sm text-zinc-500">{t.t("reviewsPage.subtitle")}</p>
        <div className="mt-4 flex items-center gap-3">
          <Select value={status} onValueChange={(value) => setStatus(value as "all" | "pending" | "approved" | "rejected")}>
            <SelectTrigger className="h-10 w-48 rounded-xl border-zinc-200">
              <SelectValue placeholder={t.t("shared.filterByStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.t("reviewsPage.filters.all")}</SelectItem>
              <SelectItem value="pending">{t.t("reviewsPage.filters.pending")}</SelectItem>
              <SelectItem value="approved">{t.t("reviewsPage.filters.approved")}</SelectItem>
              <SelectItem value="rejected">{t.t("reviewsPage.filters.rejected")}</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-zinc-500">{t.t("reviewsPage.pendingInView", { count: pendingCount })}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-14 animate-pulse rounded-xl bg-zinc-100" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
        ) : items.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-zinc-100 bg-zinc-50 px-4 py-4 text-sm text-zinc-600">
            <MessageSquareMore className="h-4 w-4" />
            {t.t("reviewsPage.empty")}
          </div>
        ) : (
          <div className="space-y-3">
            {paginatedItems.map((item) => (
              <article key={item._id} className="rounded-xl border border-zinc-100 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-zinc-900">{item.name} - {item.productName}</p>
                  <p className="inline-flex items-center gap-1 text-xs text-zinc-500">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    {item.rating}/5
                  </p>
                </div>
                <p className="mt-1 text-xs uppercase tracking-wide text-zinc-400">{item.status}</p>
                <p className="mt-2 text-sm text-zinc-600">{item.comment}</p>
                <p className="mt-2 text-xs text-zinc-400">{item.createdAt ? new Date(item.createdAt).toLocaleString() : "now"}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" className="rounded-lg border-zinc-200" onClick={() => void updateStatus(item._id, "approved")}>
                    {t.t("reviewsPage.actions.approve")}
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-lg border-zinc-200" onClick={() => void updateStatus(item._id, "rejected")}>
                    {t.t("reviewsPage.actions.reject")}
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-lg border-zinc-200 text-zinc-600" onClick={() => void updateStatus(item._id, "pending")}>
                    {t.t("reviewsPage.actions.pending")}
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-lg border-zinc-200 text-rose-600" onClick={() => void removeReview(item._id)}>
                    <Trash2 className="mr-1 h-3.5 w-3.5" />
                    {t.t("reviewsPage.actions.delete")}
                  </Button>
                </div>
              </article>
            ))}

            <div className="mt-1 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-zinc-500">{startItem}-{endItem} / {items.length}</p>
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
                    className={`min-w-9 rounded-lg ${pageNumber === page ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-zinc-200 text-zinc-700"}`}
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
          </div>
        )}
      </section>
    </div>
  );
}
