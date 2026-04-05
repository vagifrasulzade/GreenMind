"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/axios";
import { cn } from "@/lib/utils";
import { productPath, productsPath } from "@/lib/routes";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";
import { useWishlistStore } from "@/store/wishlist.store";

type Product = {
  _id: string;
  name: string;
  price: number;
  stock: number;
  images?: string[];
  slug?: string;
};

type WishlistGridProps = {
  locale: string;
  products: Product[];
  onRemoved?: (id: string) => void;
  onCartUpdated?: () => void;
};

export function WishlistGrid({ locale, products, onRemoved, onCartUpdated }: WishlistGridProps) {
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("dashboard");
  const setWishlistIds = useWishlistStore((s) => s.setIds);
  const fallbackProductsHref = productsPath(locale);

  const remove = async (id: string) => {
    try {
      const res = await api.post("/wishlist/toggle", { productId: id });
      const nextProducts = Array.isArray(res.data?.products) ? res.data.products : [];
      const nextIds = nextProducts.map((p: any) => String(p?._id || p)).filter(Boolean);
      setWishlistIds(nextIds);
      onRemoved?.(id);
      toast.success(t.t("wishlistSection.removedSuccess"));
    } catch {
      toast.error(t.t("wishlistSection.updateFailed"));
    }
  };

  const moveToCart = async (id: string) => {
    try {
      await api.post("/cart/items", { productId: id, quantity: 1 });
      const res = await api.post("/wishlist/toggle", { productId: id });
      const nextProducts = Array.isArray(res.data?.products) ? res.data.products : [];
      const nextIds = nextProducts.map((p: any) => String(p?._id || p)).filter(Boolean);
      setWishlistIds(nextIds);
      onRemoved?.(id);
      onCartUpdated?.();
      toast.success(t.t("wishlistSection.addedToCart"));
    } catch {
      toast.error(t.t("wishlistSection.addToCartFailed"));
    }
  };

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6e8e3] bg-[#f9fdfb] px-6 py-16 text-center">
        <Heart className="mb-3 size-12 text-[#a8c9be]" strokeWidth={1.5} />
        <p className="font-medium text-[#163c31]">{t.t("wishlistSection.emptyTitle")}</p>
        <p className="mt-1 text-sm text-[#56756c]">{t.t("wishlistSection.emptySubtitle")}</p>
        <Button asChild className="mt-6 rounded-xl bg-[#163c31] text-white! hover:bg-[#0f3027] hover:text-white!">
          <Link href={fallbackProductsHref} className="text-white!">
            {t.t("wishlistSection.exploreProducts")}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((p) => {
        const img = p.images?.[0];
        const href = productPath(locale, p.slug);
        return (
          <div
            key={p._id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8f2ee] bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <Link href={href} className="relative aspect-4/3 bg-[#f4fbf8]">
              {img ? (
                <Image src={img} alt="" fill className="object-cover" sizes="(max-width:768px) 100vw, 33vw" />
              ) : (
                <div className="flex h-full items-center justify-center text-[#a8c9be]">{t.t("wishlistSection.noImage")}</div>
              )}
            </Link>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div>
                <Link href={href} className="font-semibold text-[#163c31] hover:underline">
                  {p.name}
                </Link>
                <p className="mt-1 text-lg font-semibold text-[#163c31]">{formatFromBase(p.price)}</p>
                <p
                  className={cn(
                    "text-xs font-medium",
                    p.stock > 0 ? "text-[#2d6b58]" : "text-[#c24d4d]"
                  )}
                >
                  {p.stock > 0 ? t.t("wishlistSection.inStock", { count: p.stock }) : t.t("wishlistSection.outOfStock")}
                </p>
              </div>
              <div className="mt-auto flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="flex-1 rounded-xl bg-[#163c31] hover:bg-[#0f3027]"
                  disabled={p.stock <= 0}
                  onClick={() => void moveToCart(p._id)}
                >
                  {t.t("wishlistSection.moveToCart")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-xl border-[#d6e8e3]"
                  onClick={() => void remove(p._id)}
                >
                  {t.t("wishlistSection.remove")}
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
