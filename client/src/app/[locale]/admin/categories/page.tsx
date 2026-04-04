"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Boxes, Eye, EyeOff, Plus, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  type AdminCategory,
  createAdminCategoryApi,
  deleteEmptyAdminCategoriesApi,
  deleteAdminCategoryApi,
  getAdminCategoriesApi,
  patchAdminCategoryApi,
} from "@/features/admin/api";
import { CreateCategoryDrawer } from "@/components/admin/CreateCategoryDrawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminCategoryInput } from "@/lib/validations/admin-category";
import { useScopedI18n } from "@/i18n/provider";

export default function AdminCategoriesPage() {
  const t = useScopedI18n("admin");
  const [items, setItems] = useState<
    Array<{
      id: string;
      name: string;
      slug: string;
      icon: string;
      description: string;
      status: "active" | "hidden";
      featured: boolean;
      products: number;
      updatedAt: string;
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const apiCategories = await getAdminCategoriesApi();
      if (Array.isArray(apiCategories)) {
        setItems(
          apiCategories.map((item: AdminCategory) => ({
            id: item._id,
            name: item.name,
            slug: item.slug || item.name.toLowerCase().replace(/\s+/g, "-"),
            icon: item.icon || "🌿",
            description: item.description || t.t("categoriesPage.noDescription"),
            status: item.status === "hidden" ? "hidden" : "active",
            featured: Boolean(item.featured),
            products: Number(item.productsCount || 0),
            updatedAt: item.updatedAt
              ? new Date(item.updatedAt).toLocaleDateString(t.locale, { month: "short", day: "numeric", year: "numeric" })
              : "-",
          }))
        );
      } else {
        setItems([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.t("categoriesPage.errors.load"));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const createCategory = async (values: AdminCategoryInput) => {
    try {
      await createAdminCategoryApi(values);
      toast.success(t.t("categoriesPage.created"));
      await load();
    } catch (err) {
      const message = err instanceof Error ? err.message : t.t("categoriesPage.errors.create");
      toast.error(message);
      throw new Error(message);
    }
  };

  const removeCategory = async (id: string) => {
    const confirmed = window.confirm(t.t("categoriesPage.confirmDelete"));
    if (!confirmed) return;

    try {
      await deleteAdminCategoryApi(id);
      toast.success(t.t("categoriesPage.deleted"));
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.t("categoriesPage.errors.delete"));
    }
  };

  const removeEmptyCategories = async () => {
    const confirmed = window.confirm(t.t("categoriesPage.confirmDeleteEmpty"));
    if (!confirmed) return;

    try {
      const result = await deleteEmptyAdminCategoriesApi();
      if (result.deletedCount > 0) {
        toast.success(t.t("categoriesPage.deletedEmpty", { count: result.deletedCount }));
      } else {
        toast.message(t.t("categoriesPage.noEmpty"));
      }
      if (result.skippedCount > 0) {
        toast.message(t.t("categoriesPage.skippedWithProducts", { count: result.skippedCount }));
      }
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.t("categoriesPage.errors.cleanEmpty"));
    }
  };

  const toggleVisibility = async (id: string, currentStatus: "active" | "hidden") => {
    try {
      const nextStatus = currentStatus === "active" ? "hidden" : "active";
      await patchAdminCategoryApi(id, { status: nextStatus });
      toast.success(nextStatus === "active" ? t.t("categoriesPage.visible") : t.t("categoriesPage.hidden"));
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.t("categoriesPage.errors.update"));
    }
  };

  const toggleFeatured = async (id: string, featured: boolean) => {
    try {
      await patchAdminCategoryApi(id, { featured: !featured });
      toast.success(!featured ? t.t("categoriesPage.featuredOn") : t.t("categoriesPage.featuredOff"));
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.t("categoriesPage.errors.update"));
    }
  };

  const filteredItems = items.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return item.name.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
  });

  useEffect(() => {
    setPage(1);
  }, [query]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / perPage));
  const paginatedItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredItems.slice(start, start + perPage);
  }, [filteredItems, page]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);
  const startItem = filteredItems.length === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, filteredItems.length);

  return (
    <div className="space-y-6 pb-8">
      <section className="gm-surface-elevated p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-zinc-900">{t.t("categoriesPage.title")}</h2>
            <p className="text-sm text-zinc-500">{t.t("categoriesPage.subtitle")}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" className="h-10 rounded-xl border-zinc-200" onClick={() => void removeEmptyCategories()}>
              <Trash2 className="mr-2 h-4 w-4" />
              {t.t("categoriesPage.clearEmpty")}
            </Button>
            <Button onClick={() => setCreateOpen(true)} className="gm-btn-primary">
              <Plus className="mr-2 h-4 w-4" />
              {t.t("categoriesPage.createCategory")}
            </Button>
          </div>
        </div>

        <div className="mt-5 max-w-md">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.t("categoriesPage.searchPlaceholder")} className="gm-input h-11 pl-9" />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
        {error ? <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.t("categoriesPage.columns.category")}</TableHead>
              <TableHead>{t.t("categoriesPage.columns.status")}</TableHead>
              <TableHead>{t.t("categoriesPage.columns.featured")}</TableHead>
              <TableHead>{t.t("categoriesPage.columns.products")}</TableHead>
              <TableHead>{t.t("categoriesPage.columns.updated")}</TableHead>
              <TableHead className="text-right">{t.t("categoriesPage.columns.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-zinc-500">{t.t("categoriesPage.loading")}</TableCell>
              </TableRow>
            ) : filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-3 text-center">
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Boxes className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">{t.t("categoriesPage.emptyTitle")}</p>
                      <p className="text-sm text-zinc-500">{t.t("categoriesPage.emptySubtitle")}</p>
                    </div>
                    <Button className="gm-btn-primary" onClick={() => setCreateOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      {t.t("categoriesPage.createCategory")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : paginatedItems.map((category) => (
              <TableRow key={category.id}>
                <TableCell>
                  <div className="flex items-start gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-zinc-100 text-base">{category.icon || "🌿"}</span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900">{category.name}</p>
                      <p className="truncate text-xs text-zinc-500">{category.slug}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={category.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-zinc-200 text-zinc-700"}>
                    {category.status === "active" ? t.t("statuses.active") : t.t("categoriesPage.hidden")}
                  </Badge>
                </TableCell>
                <TableCell>
                  {category.featured ? <Badge className="bg-amber-100 text-amber-700">{t.t("statuses.featured")}</Badge> : <span className="text-xs text-zinc-500">{t.t("shared.no")}</span>}
                </TableCell>
                <TableCell>{category.products}</TableCell>
                <TableCell>{category.updatedAt}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => void toggleVisibility(category.id, category.status)}>
                      {category.status === "active" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => void toggleFeatured(category.id, category.featured)}>
                      <Star className={`h-4 w-4 ${category.featured ? "fill-amber-400 text-amber-500" : ""}`} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-rose-500" onClick={() => void removeCategory(category.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {!loading && filteredItems.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">{startItem}-{endItem} / {filteredItems.length}</p>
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
        ) : null}
      </section>

      <CreateCategoryDrawer open={createOpen} onOpenChange={setCreateOpen} onSubmitCategory={createCategory} />
    </div>
  );
}
