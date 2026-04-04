"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/admin/StatusBadge";
import { deleteAdminProductApi, getAdminCategoriesApi, getAdminProductsApi } from "@/features/admin/api";
import { Button } from "@/components/ui/button";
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
import { useDebounce } from "@/hooks/useDebounce";
import { useScopedI18n } from "@/i18n/provider";
import { normalizeImageSrc } from "@/lib/utils";

type ProductRow = {
  id: string;
  image: string;
  name: string;
  category: string;
  price: string;
  stock: number;
  status: "active" | "draft" | "low-stock";
};

export default function AdminProductsPage() {
  const adminT = useScopedI18n("admin");
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const [items, setItems] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 350);
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [categoryOptions, setCategoryOptions] = useState<Array<{ _id: string; name: string }>>([]);
  const tRef = useRef(adminT);

  useEffect(() => {
    tRef.current = adminT;
  }, [adminT]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await getAdminProductsApi({
        q: debouncedQ,
        category,
        status,
        page,
        limit,
      });

      const responseLike = res as {
        items?: Array<{
          _id: string;
          name: string;
          image?: string;
          images?: string[];
          category?: { _id?: string; name?: string; slug?: string } | string;
          price?: number;
          stock?: number;
        }>;
        data?: { items?: Array<{
          _id: string;
          name: string;
          image?: string;
          images?: string[];
          category?: { _id?: string; name?: string; slug?: string } | string;
          price?: number;
          stock?: number;
        }> };
        products?: Array<{
          _id: string;
          name: string;
          image?: string;
          images?: string[];
          category?: { _id?: string; name?: string; slug?: string } | string;
          price?: number;
          stock?: number;
        }>;
        pagination?: { page?: number; limit?: number; total?: number; totalPages?: number };
      };

      const list = Array.isArray(responseLike.items)
        ? responseLike.items
        : Array.isArray(responseLike.data?.items)
          ? responseLike.data.items
          : Array.isArray(responseLike.products)
            ? responseLike.products
            : [];

      if (!Array.isArray(list)) {
        setItems([]);
        setPagination({ page: 1, limit, total: 0, totalPages: 1 });
        return;
      }

      const resolvedPagination = responseLike.pagination || {
        page,
        limit,
        total: list.length,
        totalPages: Math.max(1, Math.ceil(list.length / limit)),
      };

      setPagination({
        page: Number(resolvedPagination.page || page),
        limit: Number(resolvedPagination.limit || limit),
        total: Number(resolvedPagination.total || 0),
        totalPages: Number(resolvedPagination.totalPages || 1),
      });

      setItems(
        list.map((product) => {
          const categoryName = typeof product.category === "object" && product.category
            ? String(product.category.name || "").trim()
            : "";

          return {
            id: product._id,
            image: product.image || product.images?.[0] || "https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=200&q=80",
            name: product.name,
            category: categoryName || "Uncategorized",
            price: `$${Number(product.price || 0).toFixed(2)}`,
            stock: Number(product.stock || 0),
            status: Number(product.stock || 0) === 0 ? "draft" : Number(product.stock || 0) < 15 ? "low-stock" : "active",
          };
        })
      );
    } catch (err) {
      console.error("[admin/products] fetch error", err);
      setError(err instanceof Error ? err.message : tRef.current.t("productsPage.errors.load"));
      setItems([]);
      setPagination({ page: 1, limit, total: 0, totalPages: 1 });
    } finally {
      setLoading(false);
    }
  }, [category, debouncedQ, limit, page, status]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQ, category, status]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getAdminCategoriesApi();
        if (Array.isArray(data)) {
          setCategoryOptions(data.map((item) => ({ _id: item._id, name: item.name })));
        }
      } catch {
        setCategoryOptions([]);
      }
    };

    void loadCategories();
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const onDelete = async (id: string) => {
    const confirmed = window.confirm(adminT.t("productsPage.confirmDelete"));
    if (!confirmed) return;

    try {
      await deleteAdminProductApi(id);
      toast.success(adminT.t("productsPage.deleted"));
      await fetchProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : adminT.t("productsPage.errors.delete"));
    }
  };

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);
  const startItem = pagination.total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, pagination.total);

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{adminT.t("productsPage.badge")}</p>
            <h2 className="text-2xl font-bold text-zinc-900">{adminT.t("productsPage.title")}</h2>
            <p className="text-sm text-zinc-500">{adminT.t("productsPage.subtitle")}</p>
          </div>
          <Link href={`/${locale}/admin/products/create`}>
            <Button className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
              <Plus className="mr-2 h-4 w-4" />
              {adminT.t("productsPage.newProduct")}
            </Button>
          </Link>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={adminT.t("productsPage.searchPlaceholder")}
              className="h-10 rounded-xl border-zinc-200 pl-9"
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-10 rounded-xl border-zinc-200">
              <SelectValue placeholder={adminT.t("productsPage.category")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{adminT.t("productsPage.allCategories")}</SelectItem>
              {categoryOptions.map((item) => (
                <SelectItem key={item._id} value={item._id}>{item.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-10 rounded-xl border-zinc-200">
              <SelectValue placeholder={adminT.t("productsPage.status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{adminT.t("productsPage.allStatuses")}</SelectItem>
              <SelectItem value="active">{adminT.t("productsPage.active")}</SelectItem>
              <SelectItem value="draft">{adminT.t("productsPage.draft")}</SelectItem>
              <SelectItem value="low-stock">{adminT.t("productsPage.lowStock")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        {error ? <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{adminT.t("productsPage.image")}</TableHead>
              <TableHead>{adminT.t("productsPage.name")}</TableHead>
              <TableHead>{adminT.t("productsPage.category")}</TableHead>
              <TableHead>{adminT.t("productsPage.price")}</TableHead>
              <TableHead>{adminT.t("productsPage.stock")}</TableHead>
              <TableHead>{adminT.t("productsPage.status")}</TableHead>
              <TableHead className="text-right">{adminT.t("productsPage.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-zinc-500">{adminT.t("productsPage.loading")}</TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-zinc-500">{adminT.t("productsPage.empty")}</TableCell>
              </TableRow>
            ) : items.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <Image src={normalizeImageSrc(product.image)} alt={product.name} width={56} height={56} className="h-12 w-12 rounded-xl object-cover" />
                </TableCell>
                <TableCell className="font-semibold text-zinc-900">{product.name}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>{product.price}</TableCell>
                <TableCell>{product.stock}</TableCell>
                <TableCell>
                  <StatusBadge status={product.status} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/${locale}/admin/products/view/${product.id}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href={`/${locale}/admin/products/edit/${product.id}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-lg text-rose-500 hover:text-rose-600"
                      onClick={() => void onDelete(product.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-zinc-500">
            {pagination.total > 0
              ? `${startItem}-${endItem} / ${pagination.total}`
              : `0 / ${pagination.total}`}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-lg border-zinc-200"
              disabled={page <= 1 || loading}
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
                disabled={loading}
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
              disabled={page >= totalPages || loading}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
