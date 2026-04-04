"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AlertTriangle, Boxes, Eye, RefreshCcw, Search } from "lucide-react";

import { getAdminInventoryApi, updateAdminInventoryApi } from "@/features/admin/api";
import type { AdminInventoryItem, AdminInventoryStatus, AdminInventorySummary } from "@/features/admin/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useScopedI18n } from "@/i18n/provider";
import { normalizeImageSrc } from "@/lib/utils";

const badgeClassMap: Record<AdminInventoryStatus, string> = {
  in_stock: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  low_stock: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  out_of_stock: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

const defaultSummary: AdminInventorySummary = {
  totalProducts: 0,
  inStockCount: 0,
  lowStockCount: 0,
  outOfStockCount: 0,
};

export default function AdminInventoryPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const [items, setItems] = useState<AdminInventoryItem[]>([]);
  const [summary, setSummary] = useState<AdminInventorySummary>(defaultSummary);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | AdminInventoryStatus>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 10;
  const [success, setSuccess] = useState<string | null>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [updatingStock, setUpdatingStock] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminInventoryItem | null>(null);
  const [nextThreshold, setNextThreshold] = useState("15");
  const [variantStockDraft, setVariantStockDraft] = useState<Record<string, string>>({});
  const t = useScopedI18n("admin");

  const loadInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAdminInventoryApi({
        q,
        status,
      });
      setItems(Array.isArray(res.items) ? res.items : []);
      setSummary(res.summary ?? defaultSummary);
    } catch (e) {
      const msg = e instanceof Error ? e.message : t.t("inventoryPage.errors.load");
      setError(msg);
      setItems([]);
      setSummary(defaultSummary);
    } finally {
      setLoading(false);
    }
  }, [q, status]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadInventory();
    }, 200);
    return () => window.clearTimeout(timeoutId);
  }, [loadInventory]);

  const filteredRows = items;

  useEffect(() => {
    setPage(1);
  }, [q, status]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / perPage));
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredRows.slice(start, start + perPage);
  }, [filteredRows, page]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);
  const startItem = filteredRows.length === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, filteredRows.length);

  const parsedVariantDraft = useMemo(() => {
    const rows: Array<{ variantId: string; stock: number }> = [];

    for (const [variantId, value] of Object.entries(variantStockDraft)) {
      const numericStock = Number(value);
      if (!Number.isFinite(numericStock) || numericStock < 0) {
        return { ok: false as const, message: t.t("inventoryPage.errors.invalidVariantStock"), rows: [] };
      }
      rows.push({ variantId, stock: Math.floor(numericStock) });
    }

    return { ok: true as const, rows, message: "" };
  }, [variantStockDraft]);

  const openStockModal = (item: AdminInventoryItem) => {
    setEditingItem(item);
    setNextThreshold(String(item.lowStockThreshold));
    const initialDraft: Record<string, string> = {};
    item.variants.forEach((variant) => {
      initialDraft[variant._id] = String(variant.stock);
    });
    setVariantStockDraft(initialDraft);
    setIsStockModalOpen(true);
  };

  const closeStockModal = () => {
    setIsStockModalOpen(false);
    setEditingItem(null);
    setNextThreshold("15");
    setVariantStockDraft({});
  };

  const onUpdateStock = async () => {
    if (!editingItem) return;

    const threshold = Number(nextThreshold);
    if (!Number.isFinite(threshold) || threshold < 0) {
      setError(t.t("inventoryPage.errors.invalidThreshold"));
      return;
    }

    if (!parsedVariantDraft.ok) {
      setError(parsedVariantDraft.message);
      return;
    }

    try {
      setUpdatingStock(true);
      setError(null);
      const response = await updateAdminInventoryApi(editingItem._id, {
        lowStockThreshold: Math.floor(threshold),
        variants: parsedVariantDraft.rows,
      });
      setSuccess(response.message || t.t("inventoryPage.stockUpdated"));
      closeStockModal();
      await loadInventory();
      window.setTimeout(() => setSuccess(null), 2600);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.t("inventoryPage.errors.updateStock"));
    } finally {
      setUpdatingStock(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{t.t("inventory")}</p>
            <h2 className="text-2xl font-bold text-zinc-900">{t.t("inventoryPage.title")}</h2>
            <p className="text-sm text-zinc-500">{t.t("inventoryPage.subtitle")}</p>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.t("inventoryPage.searchPlaceholder")} className="h-10 rounded-xl border-zinc-200 pl-9" />
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <article className="rounded-xl border border-zinc-100 bg-zinc-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">{t.t("inventoryPage.totalProducts")}</p>
            <p className="mt-2 text-2xl font-bold text-zinc-900">{summary.totalProducts}</p>
          </article>
          <article className="rounded-xl border border-emerald-100 bg-emerald-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">{t.t("statuses.inStock")}</p>
            <p className="mt-2 text-2xl font-bold text-emerald-800">{summary.inStockCount}</p>
          </article>
          <article className="rounded-xl border border-amber-100 bg-amber-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-700">{t.t("statuses.lowStock")}</p>
            <p className="mt-2 text-2xl font-bold text-amber-800">{summary.lowStockCount}</p>
          </article>
          <article className="rounded-xl border border-rose-100 bg-rose-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-rose-700">{t.t("statuses.outOfStock")}</p>
            <p className="mt-2 text-2xl font-bold text-rose-800">{summary.outOfStockCount}</p>
          </article>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Boxes className="h-4 w-4 text-emerald-600" />
            <p className="text-sm font-semibold text-zinc-900">{t.t("inventoryPage.tableTitle")}</p>
          </div>
          <div className="flex w-full max-w-xs items-center gap-2">
            <Select value={status} onValueChange={(value: "all" | AdminInventoryStatus) => setStatus(value)}>
              <SelectTrigger className="h-10 w-full rounded-xl border-zinc-200">
                <SelectValue placeholder={t.t("shared.filterByStatus")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.t("shared.allStatuses")}</SelectItem>
                <SelectItem value="in_stock">{t.t("statuses.inStock")}</SelectItem>
                <SelectItem value="low_stock">{t.t("statuses.lowStock")}</SelectItem>
                <SelectItem value="out_of_stock">{t.t("statuses.outOfStock")}</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="h-10 rounded-xl" onClick={() => void loadInventory()}>
              <RefreshCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {success ? (
          <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>
        ) : null}

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-12 animate-pulse rounded-xl bg-zinc-100" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
        ) : filteredRows.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <AlertTriangle className="h-4 w-4" />
            {t.t("inventoryPage.empty")}
          </div>
        ) : (
          <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.t("inventoryPage.columns.image")}</TableHead>
                <TableHead>{t.t("inventoryPage.columns.productName")}</TableHead>
                <TableHead>{t.t("inventoryPage.columns.sku")}</TableHead>
                <TableHead>{t.t("inventoryPage.columns.category")}</TableHead>
                <TableHead>{t.t("inventoryPage.columns.totalStock")}</TableHead>
                <TableHead>{t.t("inventoryPage.columns.variantStock")}</TableHead>
                <TableHead>{t.t("inventoryPage.columns.lowStockThreshold")}</TableHead>
                <TableHead>{t.t("inventoryPage.columns.status")}</TableHead>
                <TableHead className="text-right">{t.t("inventoryPage.columns.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRows.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>
                    <Image
                      src={normalizeImageSrc(item.images?.[0])}
                      alt={item.name}
                      width={56}
                      height={56}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                  </TableCell>
                  <TableCell className="font-semibold text-zinc-900">{item.name}</TableCell>
                  <TableCell>{item.sku || "-"}</TableCell>
                  <TableCell>{item.category?.name || t.t("shared.general")}</TableCell>
                  <TableCell className="font-semibold">{item.stock}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      {item.variants.length === 0 ? (
                        <span className="text-xs text-zinc-500">{t.t("inventoryPage.noVariants")}</span>
                      ) : (
                        item.variants.map((variant) => (
                          <span
                            key={variant._id}
                            className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-medium text-zinc-700"
                          >
                            {variant.size}: {variant.stock}
                          </span>
                        ))
                      )}
                    </div>
                    {item.variantSummary.lowStockVariants > 0 || item.variantSummary.outOfStockVariants > 0 ? (
                      <p className="mt-1 text-[11px] text-amber-700">
                        {item.variantSummary.lowStockVariants > 0 ? `${item.variantSummary.lowStockVariants} low` : ""}
                        {item.variantSummary.lowStockVariants > 0 && item.variantSummary.outOfStockVariants > 0 ? " • " : ""}
                        {item.variantSummary.outOfStockVariants > 0 ? `${item.variantSummary.outOfStockVariants} out` : ""}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell>{item.lowStockThreshold}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeClassMap[item.status]}`}
                    >
                      {item.status === "in_stock" ? t.t("statuses.inStock") : item.status === "low_stock" ? t.t("statuses.lowStock") : t.t("statuses.outOfStock")}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button asChild variant="outline" className="h-8 rounded-lg">
                        <Link href={`/${locale}/admin/inventory/${item._id}`}>
                          <Eye className="mr-1 h-3.5 w-3.5" />
                          {t.t("shared.view")}
                        </Link>
                      </Button>
                      <Button variant="outline" className="h-8 rounded-lg" onClick={() => openStockModal(item)}>
                        {t.t("inventoryPage.updateStock")}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">{startItem}-{endItem} / {filteredRows.length}</p>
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
          </>
        )}
      </section>

      <Dialog
        open={isStockModalOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeStockModal();
            return;
          }
          setIsStockModalOpen(true);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.t("inventoryPage.modal.title")}</DialogTitle>
            <DialogDescription>
              {editingItem ? t.t("inventoryPage.modal.descriptionWithName", { name: editingItem.name }) : t.t("inventoryPage.modal.description")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-800" htmlFor="low-stock-threshold">{t.t("inventoryPage.columns.lowStockThreshold")}</label>
              <Input
                id="low-stock-threshold"
                type="number"
                min={0}
                value={nextThreshold}
                onChange={(e) => setNextThreshold(e.target.value)}
                placeholder={t.t("inventoryPage.modal.thresholdPlaceholder")}
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-zinc-800">{t.t("inventoryPage.modal.variants")}</p>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {editingItem?.variants.map((variant) => (
                  <div key={variant._id} className="grid grid-cols-[64px_1fr_120px] items-center gap-2 rounded-lg border border-zinc-200 p-2">
                    <span className="text-xs font-semibold text-zinc-700">{variant.size}</span>
                    <span className="truncate text-xs text-zinc-500">{variant.sku || t.t("inventoryPage.modal.noSku")}</span>
                    <Input
                      type="number"
                      min={0}
                      value={variantStockDraft[variant._id] ?? String(variant.stock)}
                      onChange={(e) =>
                        setVariantStockDraft((prev) => ({
                          ...prev,
                          [variant._id]: e.target.value,
                        }))
                      }
                      placeholder={t.t("inventoryPage.modal.stockPlaceholder")}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeStockModal} disabled={updatingStock}>{t.t("shared.cancel")}</Button>
            <Button className="bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => void onUpdateStock()} disabled={updatingStock}>
              {updatingStock ? t.t("shared.updating") : t.t("shared.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
