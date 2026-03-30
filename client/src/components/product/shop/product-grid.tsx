import { ProductCardPremium } from "@/components/product/shop/product-card-premium";
import type { ProductGridItem } from "@/components/product/shop/types";

type ProductGridProps = {
  locale: string;
  items: ProductGridItem[];
  loading: boolean;
};

export function ProductGrid({ locale, items, loading }: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={`skeleton-${i}`} className="overflow-hidden rounded-2xl border border-[#e2f0ea] bg-white p-3 shadow-sm">
            <div className="aspect-[4/3] animate-pulse rounded-xl bg-[#edf6f2]" />
            <div className="mt-4 space-y-2">
              <div className="h-3 w-24 animate-pulse rounded bg-[#edf6f2]" />
              <div className="h-4 w-40 animate-pulse rounded bg-[#edf6f2]" />
              <div className="h-3 w-20 animate-pulse rounded bg-[#edf6f2]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((product, index) => (
        <ProductCardPremium key={product._id} product={product} locale={locale} index={index} />
      ))}
    </div>
  );
}
