"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { Product } from "@/types/product";
import { Button } from "@/components/ui/button";
import { productPath } from "@/lib/routes";
import { useAuthStore } from "@/store/auth.store";
import { api } from "@/lib/axios";
import { useWishlistStore } from "@/store/wishlist.store";
import { useCurrency } from "@/hooks/useCurrency";

type RelatedProductsSectionProps = {
  locale?: string;
  products: Product[];
};

export function RelatedProductsSection({ locale, products }: RelatedProductsSectionProps) {
  if (products.length === 0) return null;

  const router = useRouter();
  const { user, loading } = useAuthStore();
  const safeLocale = locale || "en";
  const ids = useWishlistStore((s) => s.ids);
  const toggleWishlistLocal = useWishlistStore((s) => s.toggle);
  const { formatFromBase } = useCurrency();

  const toggleWishlist = async (productId: string, redirectTo?: string) => {
    if (loading) {
      toast.info("Checking session...");
      return;
    }
    if (!user) {
      router.push(`/${safeLocale}/login?next=${encodeURIComponent(redirectTo || `/${safeLocale}/products`)}`);
      return;
    }

    try {
      const res = await api.post("/wishlist/toggle", { productId });
      const nextProducts = Array.isArray(res.data?.products) ? res.data.products : [];
      const isInWishlist = nextProducts.some((p: any) => String(p?._id || p) === String(productId));
      const currentIsInWishlist = ids.includes(productId);
      if (isInWishlist !== currentIsInWishlist) {
        toggleWishlistLocal(productId);
      }
      toast.success(isInWishlist ? "Added to wishlist" : "Removed from wishlist");
    } catch {
      toast.error("Could not update wishlist");
    }
  };

  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-2xl font-semibold tracking-[-0.02em] text-zinc-900">Related Products</h3>
        <p className="text-sm text-zinc-500">Curated picks from the same plant family and style.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => {
          const image = product.images?.[0] || product.image || "/images/products/placeholder.png";
          const hasDiscount = Number(product.comparePrice || 0) > Number(product.price || 0);
          return (
            <article key={product._id} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <Link href={productPath(locale, product.slug)} className="relative block overflow-hidden bg-[#f3faf7]">
              {/* safeLocale used for route building below */}
                <Image src={image} alt={product.name} width={420} height={320} className="h-44 w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void toggleWishlist(product._id, productPath(safeLocale, product.slug));
                  }}
                  className={`absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/90 backdrop-blur ${
                    ids.includes(product._id) ? "border-emerald-200 bg-emerald-50 text-[#163c31]" : "text-zinc-600"
                  }`}
                  aria-label="Add to wishlist"
                >
                  <Heart
                    className="h-4 w-4"
                    fill={ids.includes(product._id) ? "#163c31" : "transparent"}
                    stroke={ids.includes(product._id) ? "#163c31" : "currentColor"}
                  />
                </button>
              </Link>
              <div className="space-y-2 p-4">
                <p className="line-clamp-1 text-sm font-semibold text-zinc-900">{product.name}</p>
                <p className="text-xs uppercase tracking-wide text-zinc-500">{product.category?.name || "Plant"}</p>
                <div className="flex items-end gap-2">
                  <p className="text-base font-semibold text-emerald-700">{formatFromBase(Number(product.price || 0))}</p>
                  {hasDiscount ? <p className="text-xs text-zinc-400 line-through">{formatFromBase(Number(product.comparePrice || 0))}</p> : null}
                </div>
                <Button asChild variant="outline" className="mt-1 w-full rounded-xl border-zinc-200">
                  <Link href={productPath(safeLocale, product.slug)}>View Product</Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
