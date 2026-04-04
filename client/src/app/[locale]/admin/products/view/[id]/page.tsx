"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { AdminProduct } from "@/features/admin/types";
import { useScopedI18n } from "@/i18n/provider";
import { normalizeImageSrc } from "@/lib/utils";

export default function AdminViewProductPage() {
  const adminT = useScopedI18n("admin");
  const params = useParams<{ locale: string; id: string }>();
  const locale = params?.locale || "en";
  const productId = params?.id || "";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [product, setProduct] = useState<AdminProduct | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!productId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/products/${productId}`, { cache: "no-store" }).then((r) => r.json());
        if (!res || res?.message) {
          setError(adminT.t("productView.errors.notFound"));
          setProduct(null);
          return;
        }
        setProduct(res as AdminProduct);
      } catch {
        setError(adminT.t("productView.errors.load"));
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [adminT, productId]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const base = (Array.isArray(product.images) ? product.images : []).map((img) => normalizeImageSrc(img, "")).filter(Boolean);
    const primary = normalizeImageSrc(product.image, "");
    if (primary && !base.includes(primary)) {
      return [primary, ...base];
    }
    return base;
  }, [product]);

  const computedStatus: "active" | "draft" | "low-stock" = useMemo(() => {
    const stock = Number(product?.stock || 0);
    if (stock === 0) return "draft";
    if (stock < 15) return "low-stock";
    return "active";
  }, [product?.stock]);

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline" className="h-9 rounded-lg border-zinc-200 px-3">
            <Link href={`/${locale}/admin/products`}>
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              {adminT.t("productView.back")}
            </Link>
          </Button>
          {product ? (
            <Button asChild className="h-9 rounded-lg bg-emerald-600 px-3 text-white hover:bg-emerald-700">
              <Link href={`/${locale}/admin/products/edit/${product._id}`}>
                <Pencil className="mr-1.5 h-4 w-4" />
                {adminT.t("productView.editProduct")}
              </Link>
            </Button>
          ) : null}
        </div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{adminT.t("productView.badge")}</p>
        <h2 className="text-2xl font-bold text-zinc-900">{adminT.t("productView.title")}</h2>
        <p className="text-sm text-zinc-500">{adminT.t("productView.subtitle")}</p>
      </section>

      {loading ? (
        <section className="rounded-2xl border border-emerald-100 bg-white p-6 text-sm text-zinc-500 shadow-sm">{adminT.t("productView.loading")}</section>
      ) : error ? (
        <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 shadow-sm">{error}</section>
      ) : product ? (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
          <section className="space-y-5 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="space-y-1">
              <h3 className="text-xl font-semibold text-zinc-900">{product.name}</h3>
              <p className="text-sm text-zinc-500">{adminT.t("productView.slug", { slug: product.slug })}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3">
                <p className="text-xs text-zinc-500">{adminT.t("productView.category")}</p>
                <p className="mt-1 text-sm font-medium text-zinc-900">{product.category?.name || adminT.t("productView.general")}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3">
                <p className="text-xs text-zinc-500">{adminT.t("productView.price")}</p>
                <p className="mt-1 text-sm font-medium text-zinc-900">${Number(product.price || 0).toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3">
                <p className="text-xs text-zinc-500">{adminT.t("productView.stock")}</p>
                <p className="mt-1 text-sm font-medium text-zinc-900">{Number(product.stock || 0)}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3">
                <p className="text-xs text-zinc-500">{adminT.t("productView.status")}</p>
                <div className="mt-1">
                  <StatusBadge status={computedStatus} />
                </div>
              </div>
            </div>

            {product.shortDescription ? (
              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{adminT.t("productView.shortDescription")}</p>
                <p className="mt-2 text-sm text-zinc-700">{product.shortDescription}</p>
              </div>
            ) : null}

            <div className="rounded-xl border border-zinc-200 bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{adminT.t("productView.description")}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-700">{product.description || "-"}</p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-4">
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-500">{adminT.t("productView.variants")}</p>
              <div className="space-y-3">
                {(product.variants || []).map((variant, index) => (
                  <div key={variant._id || `${variant.size}-${index}`} className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/40 p-3 md:grid-cols-12">
                    <div className="md:col-span-2">
                      <p className="text-xs text-zinc-500">{adminT.t("productView.size")}</p>
                      <p className="text-sm font-medium text-zinc-900">{variant.size}</p>
                    </div>
                    <div className="md:col-span-3">
                      <p className="text-xs text-zinc-500">{adminT.t("productView.price")}</p>
                      <p className="text-sm font-medium text-zinc-900">${Number(variant.price || 0).toFixed(2)}</p>
                    </div>
                    <div className="md:col-span-3">
                      <p className="text-xs text-zinc-500">{adminT.t("productView.discount")}</p>
                      <p className="text-sm font-medium text-zinc-900">${Number(variant.discountPrice || 0).toFixed(2)}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-xs text-zinc-500">{adminT.t("productView.stock")}</p>
                      <p className="text-sm font-medium text-zinc-900">{Number(variant.stock || 0)}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-xs text-zinc-500">{adminT.t("productView.flags")}</p>
                      <p className="text-sm font-medium text-zinc-900">
                        {variant.isDefault ? adminT.t("productView.default") : adminT.t("productView.regular")} / {variant.isActive === false ? adminT.t("productView.inactive") : adminT.t("productsPage.active")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <p className="mb-3 text-sm font-semibold text-zinc-900">{adminT.t("productView.images")}</p>
              {gallery.length > 0 ? (
                <div className="space-y-2">
                  <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                    <Image src={gallery[0]} alt={product.name} width={640} height={400} className="h-48 w-full object-cover" />
                  </div>
                  {gallery.length > 1 ? (
                    <div className="grid grid-cols-3 gap-2">
                      {gallery.slice(1).map((url, idx) => (
                        <div key={`${url}-${idx}`} className="relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                          <Image src={url} alt={`${product.name} ${idx + 2}`} width={160} height={120} className="h-20 w-full object-cover" />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : (
                <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-500">{adminT.t("productView.noImages")}</p>
              )}
            </section>

            <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <p className="mb-2 text-sm font-semibold text-zinc-900">{adminT.t("productView.merchandising")}</p>
              <div className="space-y-2 text-sm text-zinc-700">
                <p>{adminT.t("productView.bestSeller", { value: product.isBestSeller ? adminT.t("productView.yes") : adminT.t("productView.no") })}</p>
                <p>{adminT.t("productView.featured", { value: product.isFeatured ? adminT.t("productView.yes") : adminT.t("productView.no") })}</p>
                <p>{adminT.t("productView.tags", { value: product.tags?.length ? product.tags.join(", ") : "-" })}</p>
              </div>
            </section>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
