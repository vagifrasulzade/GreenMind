"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Boxes, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect } from "react";
import {
  getAdminInventoryDetailApi,
  updateAdminInventoryApi,
  updateAdminVariantStockApi,
} from "@/features/admin/api";
import type { AdminInventoryItem, AdminInventoryStatus } from "@/features/admin/types";
import { useScopedI18n } from "@/i18n/provider";

const badgeClassMap: Record<AdminInventoryStatus, string> = {
  in_stock: "bg-emerald-100 text-emerald-700",
  low_stock: "bg-amber-100 text-amber-700",
  out_of_stock: "bg-rose-100 text-rose-700",
};

export default function AdminInventoryDetailPage() {
  const params = useParams<{ locale: string; id: string }>();
  const locale = params?.locale || "en";
  const productId = params?.id || "";

  const [item, setItem] = useState<AdminInventoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [thresholdDraft, setThresholdDraft] = useState("15");
  const [variantDraft, setVariantDraft] = useState<Record<string, string>>({});
  const t = useScopedI18n("admin");

  const loadDetail = async () => {
    if (!productId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminInventoryDetailApi(productId);
      const nextItem = data?.item || null;
      setItem(nextItem);
      setThresholdDraft(String(nextItem?.lowStockThreshold ?? 15));

      const nextDraft: Record<string, string> = {};
      (nextItem?.variants || []).forEach((variant) => {
        nextDraft[variant._id] = String(variant.stock);
      });
      setVariantDraft(nextDraft);
    } catch (e) {
      setItem(null);
      setError(e instanceof Error ? e.message : t.t("inventoryDetailPage.errors.load"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDetail();
  }, [productId]);

  const totalStock = useMemo(
    () =>
      Object.values(variantDraft).reduce((sum, stock) => {
        const value = Number(stock);
        return sum + (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);
      }, 0),
    [variantDraft]
  );

  const updateAll = async () => {
    if (!item) return;

    const threshold = Number(thresholdDraft);
    if (!Number.isFinite(threshold) || threshold < 0) {
      setError(t.t("inventoryDetailPage.errors.invalidThreshold"));
      return;
    }

    const variants = item.variants.map((variant) => {
      const stock = Number(variantDraft[variant._id]);
      if (!Number.isFinite(stock) || stock < 0) {
        throw new Error(`Invalid stock for size ${variant.size}`);
      }
      return { variantId: variant._id, stock: Math.floor(stock) };
    });

    try {
      setUpdating(true);
      setError(null);
      const response = await updateAdminInventoryApi(item._id, {
        lowStockThreshold: Math.floor(threshold),
        variants,
      });
      setItem(response.item);
      setSuccess(response.message || t.t("inventoryDetailPage.updated"));
      window.setTimeout(() => setSuccess(null), 2200);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.t("inventoryDetailPage.errors.updateInventory"));
    } finally {
      setUpdating(false);
    }
  };

  const updateSingleVariant = async (variantId: string) => {
    if (!item) return;
    const nextStock = Number(variantDraft[variantId]);
    if (!Number.isFinite(nextStock) || nextStock < 0) {
      setError(t.t("inventoryDetailPage.errors.invalidVariantStock"));
      return;
    }

    try {
      setUpdating(true);
      setError(null);
      const response = await updateAdminVariantStockApi(item._id, variantId, Math.floor(nextStock));
      setItem(response.item);
      setSuccess(response.message || t.t("inventoryDetailPage.variantUpdated"));
      window.setTimeout(() => setSuccess(null), 1800);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.t("inventoryDetailPage.errors.updateVariant"));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{t.t("inventoryDetailPage.badge")}</p>
            <h2 className="text-2xl font-bold text-zinc-900">{loading ? t.t("shared.loading") : item?.name || t.t("shared.product")}</h2>
            <p className="text-sm text-zinc-500">{t.t("inventoryDetailPage.subtitle")}</p>
          </div>
          <Button asChild variant="outline" className="h-10 rounded-xl">
            <Link href={`/${locale}/admin/inventory`}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              {t.t("shared.back")}
            </Link>
          </Button>
        </div>
      </section>

      {loading ? (
        <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-12 animate-pulse rounded-lg bg-zinc-100" />
            ))}
          </div>
        </section>
      ) : error ? (
        <section className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">{error}</section>
      ) : !item ? (
        <section className="rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600">{t.t("inventoryDetailPage.notFound")}</section>
      ) : (
        <>
          <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="grid gap-4 md:grid-cols-[96px_minmax(0,1fr)]">
              <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-zinc-100">
                <Image
                  src={item.images?.[0] || "/images/products/placeholder.png"}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="space-y-2">
                <p className="text-xs text-zinc-500">{t.t("shared.category")}: {item.category?.name || t.t("shared.general")}</p>
                <p className="text-sm text-zinc-700">{t.t("shared.sku")}: {item.sku || "-"}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-700">
                    {t.t("inventoryDetailPage.totalStock", { count: totalStock })}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeClassMap[item.status]}`}>
                    {item.status === "in_stock" ? t.t("statuses.inStock") : item.status === "low_stock" ? t.t("statuses.lowStock") : t.t("statuses.outOfStock")}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-[220px_auto] sm:items-end">
              <div className="space-y-1">
                <label htmlFor="threshold" className="text-xs font-semibold uppercase tracking-wide text-zinc-600">{t.t("inventoryPage.columns.lowStockThreshold")}</label>
                <Input
                  id="threshold"
                  type="number"
                  min={0}
                  value={thresholdDraft}
                  onChange={(e) => setThresholdDraft(e.target.value)}
                />
              </div>
              <Button className="h-10 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 sm:w-fit" onClick={() => void updateAll()} disabled={updating}>
                <Save className="mr-1 h-4 w-4" />
                {updating ? t.t("shared.saving") : t.t("inventoryDetailPage.saveAll")}
              </Button>
            </div>
          </section>

          <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-2">
              <Boxes className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-semibold text-zinc-900">{t.t("inventoryDetailPage.variants")}</h3>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600">
                {t.t("inventoryDetailPage.sizesCount", { count: item.variants.length })}
              </span>
            </div>

            <div className="mb-2 hidden grid-cols-[72px_minmax(0,1fr)_120px_104px_84px] gap-2 px-3 text-[11px] font-semibold uppercase tracking-wide text-zinc-500 md:grid">
              <span>{t.t("shared.size")}</span>
              <span>{t.t("shared.sku")}</span>
              <span>{t.t("shared.stock")}</span>
              <span>{t.t("shared.status")}</span>
              <span className="text-right">{t.t("shared.action")}</span>
            </div>

            <div className="space-y-2.5">
              {item.variants.map((variant) => (
                <div key={variant._id} className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3">
                  <div className="grid items-center gap-2 md:grid-cols-[72px_minmax(0,1fr)_120px_104px_84px]">
                    <p className="text-sm font-semibold text-zinc-900">{variant.size}</p>
                    <p className="truncate text-xs text-zinc-500">{variant.sku || t.t("inventoryPage.modal.noSku")}</p>
                    <Input
                      type="number"
                      min={0}
                      value={variantDraft[variant._id] ?? String(variant.stock)}
                      onChange={(e) =>
                        setVariantDraft((prev) => ({
                          ...prev,
                          [variant._id]: e.target.value,
                        }))
                      }
                      className="h-9 bg-white"
                    />
                    <span className={`inline-flex justify-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeClassMap[variant.status]}`}>
                      {variant.status === "in_stock" ? t.t("statuses.inStock") : variant.status === "low_stock" ? t.t("statuses.lowStock") : t.t("statuses.outOfStock")}
                    </span>
                    <Button variant="outline" className="h-9 rounded-lg bg-white" onClick={() => void updateSingleVariant(variant._id)} disabled={updating}>
                      {t.t("shared.save")}
                    </Button>
                  </div>

                  <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-zinc-500 md:hidden">
                    <span>{t.t("shared.sku")}: {variant.sku || "-"}</span>
                    <span className="text-center">{t.t("shared.stock")}: {variantDraft[variant._id] ?? String(variant.stock)}</span>
                    <span className="text-right">{variant.status === "in_stock" ? t.t("statuses.inStock") : variant.status === "low_stock" ? t.t("statuses.lowStock") : t.t("statuses.outOfStock")}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {success ? <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{success}</p> : null}
        </>
      )}
    </div>
  );
}
