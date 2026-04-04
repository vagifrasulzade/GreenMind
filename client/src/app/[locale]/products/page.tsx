"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ChevronRight, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import Container from "@/components/layout/Container";
import { getProducts } from "@/features/products/api";
import { api } from "@/lib/axios";
import { useFilterStore } from "@/store/filter.store";
import { Product } from "@/types/product";
import { ProductGrid } from "@/components/product/shop/product-grid";
import { ProductsToolbar } from "@/components/product/shop/products-toolbar";
import { FilterSidebar } from "@/components/product/shop/filter-sidebar";
import { FilterDrawer } from "@/components/product/shop/filter-drawer";
import { EmptyProductsState } from "@/components/product/shop/empty-products-state";
import type { ProductCategory } from "@/components/product/shop/types";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import { useScopedI18n } from "@/i18n/provider";

const CATEGORY_ORDER = [
  "house plants",
  "potter plants",
  "seeds",
  "small plants",
  "big plants",
  "succulents",
  "terrariums",
  "gardening",
  "accessories",
] as const;

function sortCategoriesByPreferredOrder(items: ProductCategory[]) {
  const orderMap = new Map<string, number>(CATEGORY_ORDER.map((name, index) => [name, index]));

  return [...items].sort((a, b) => {
    const aKey = String(a.name || "").trim().toLowerCase();
    const bKey = String(b.name || "").trim().toLowerCase();
    const aRank = orderMap.get(aKey) ?? Number.MAX_SAFE_INTEGER;
    const bRank = orderMap.get(bKey) ?? Number.MAX_SAFE_INTEGER;

    if (aRank !== bRank) return aRank - bRank;
    return aKey.localeCompare(bKey);
  });
}

export default function ProductsPage() {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale || "en";
  const t = useScopedI18n("products");
  const common = useScopedI18n("common");
  const searchParams = useSearchParams();
  const bestSellerOnly = searchParams.get("bestSeller") === "true";
  const filters = useFilterStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState(() => searchParams.get("q")?.trim() || "");
  const debouncedQuery = useDebounce(query, 300);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [categories, setCategories] = useState<ProductCategory[]>([]);

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const { data } = await api.get<ProductCategory[]>("/categories");
        if (!cancelled) {
          const items = Array.isArray(data) ? data : [];
          setCategories(sortCategoriesByPreferredOrder(items));
        }
      } catch {
        if (!cancelled) setCategories([]);
      }
    };

    void loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProducts({
          category: filters.category,
          size: filters.size,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          bestSeller: bestSellerOnly,
          q: debouncedQuery,
          sort: filters.sort,
          page: filters.page,
          limit: 6,
        });

        if (cancelled) return;
        setProducts(Array.isArray(data.products) ? data.products : []);
        setPages(data.pagination?.pages || 1);
        setTotal(data.pagination?.total || 0);
      } catch {
        if (cancelled) return;
        setProducts([]);
        setPages(1);
        setTotal(0);
        setError(t.t("loadError"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, [bestSellerOnly, debouncedQuery, filters.category, filters.maxPrice, filters.minPrice, filters.page, filters.size, filters.sort]);

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (q && !product.name.toLowerCase().includes(q)) return false;
      if (inStockOnly && product.stock <= 0) return false;
      return true;
    });
  }, [products, query, inStockOnly]);

  const handleClearFilters = () => {
    filters.reset();
    setQuery("");
    setInStockOnly(false);
  };

  const applyFiltersAndCloseMobile = () => {
    setMobileFiltersOpen(false);
    toast.success(t.t("filtersApplied"));
  };

  const filterPanel = (
    <div className="space-y-3">
      <FilterSidebar
        category={filters.category}
        size={filters.size}
        minPrice={filters.minPrice}
        maxPrice={filters.maxPrice}
        inStockOnly={inStockOnly}
        categories={categories}
        onCategoryChange={(value) => filters.setFilters({ category: value, page: 1 })}
        onSizeChange={(value) => filters.setFilters({ size: value, page: 1 })}
        onMinPriceChange={(value) => filters.setFilters({ minPrice: value, page: 1 })}
        onMaxPriceChange={(value) => filters.setFilters({ maxPrice: value, page: 1 })}
        onInStockChange={setInStockOnly}
        onClearFilters={handleClearFilters}
      />

      <Button
        type="button"
        className="w-full rounded-xl bg-[#163c31] text-white hover:bg-[#0f3027] md:hidden"
        onClick={applyFiltersAndCloseMobile}
      >
        {t.t("applyFilters")}
      </Button>
    </div>
  );

  return (
    <main className="bg-[#f7fbf9]">
      <Container>
        <div className="py-8 sm:py-10 lg:py-12">
          <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <nav className="mb-3 flex items-center gap-2 text-sm text-[#6b8b80]">
              <Link href={`/${locale}`} className="hover:text-[#244d40]">
                {common.t("home")}
              </Link>
              <ChevronRight className="size-3.5" />
              <span className="text-[#356b5a]">{t.t("breadcrumbShop")}</span>
            </nav>
            <h1 className="text-4xl font-extrabold tracking-tight text-[#163c31]">{t.t("title")}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5f7f74] sm:text-base">
              {t.t("subtitle")}
            </p>
            <p className="mt-3 text-sm font-medium text-[#2f6b59]">{t.t("plantsFound", { count: total })}</p>
          </motion.section>

          <div className="mt-6 space-y-4">
            <ProductsToolbar
              query={query}
              sort={filters.sort}
              resultCount={visibleProducts.length}
              onQueryChange={setQuery}
              onSortChange={(value) => filters.setFilters({ sort: value, page: 1 })}
              onOpenMobileFilters={() => setMobileFiltersOpen(true)}
            />

            <div className="grid gap-5 lg:grid-cols-[18.5rem_minmax(0,1fr)] lg:items-start">
              <div className="hidden md:block">{filterPanel}</div>

              <section className="space-y-4">
                {error ? (
                  <div className="rounded-2xl border border-[#edd9d9] bg-white px-5 py-10 text-center text-[#8b3a3a]">
                    {error}
                  </div>
                ) : visibleProducts.length === 0 && !loading ? (
                  <EmptyProductsState locale={locale} onClearFilters={handleClearFilters} />
                ) : (
                  <ProductGrid locale={locale} items={visibleProducts} loading={loading} />
                )}

                {!loading && pages > 1 ? (
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#e2f0ea] bg-white p-3">
                    {Array.from({ length: pages }).map((_, i) => {
                      const pageNum = i + 1;
                      const active = filters.page === pageNum;
                      return (
                        <button
                          key={`page-${pageNum}`}
                          type="button"
                          onClick={() => filters.setFilters({ page: pageNum })}
                          className={`inline-flex size-9 items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
                            active
                              ? "bg-[#163c31] text-white"
                              : "border border-[#d5e8e1] bg-[#f9fdfb] text-[#2e5e50] hover:bg-[#eef8f4]"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            </div>
          </div>
        </div>
      </Container>

      <FilterDrawer open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#eef8f4] px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#356b5a]">
          <SlidersHorizontal className="size-3.5" />
          {t.t("filtersTitle")}
        </div>
        {filterPanel}
      </FilterDrawer>
    </main>
  );
}
