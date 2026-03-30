"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";
import { api } from "@/lib/axios";
import { addCartItemApi } from "@/features/cart/api";
import { dispatchCartUpdated } from "@/lib/cart-events";
import { useWishlistStore } from "@/store/wishlist.store";
import type { ProductGridItem } from "@/components/product/shop/types";
import { productPath } from "@/lib/routes";
import { useCurrency } from "@/hooks/useCurrency";

type ProductCardPremiumProps = {
  product: ProductGridItem;
  locale?: string;
  index: number;
};

export function ProductCardPremium({ product, locale, index }: ProductCardPremiumProps) {
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();
  const { user, loading } = useAuthStore();
  const ids = useWishlistStore((s) => s.ids);
  const toggleWishlistLocal = useWishlistStore((s) => s.toggle);
  const safeLocale = locale || "en";
  const { formatFromBase } = useCurrency();
  const image = product.images?.[0] || "/images/products/placeholder.png";
  const detailsHref = productPath(safeLocale, product.slug);
  const isInWishlist = ids.includes(product._id);

  const rating = Number(product.rating || 0);
  const reviewCount = Number(product.reviewCount || 0);
  const hasDiscount = product.comparePrice && product.comparePrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round((((product.comparePrice as number) - product.price) / (product.comparePrice as number)) * 100)
    : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, delay: Math.min(index * 0.04, 0.25) }}
      className="group overflow-hidden rounded-2xl border border-[#e2f0ea] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(16,59,48,0.10)]"
    >
      <div className="relative aspect-4/3 overflow-hidden bg-[#f4fbf8]">
        <Link href={detailsHref}>
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const goLogin = () => router.push(`/${safeLocale}/login?next=${encodeURIComponent(detailsHref)}`);
            const toggle = async () => {
              if (loading) {
                toast.info("Checking session...");
                return;
              }
              if (!user) {
                goLogin();
                return;
              }

              try {
                const res = await api.post("/wishlist/toggle", { productId: product._id });
                const nextProducts = Array.isArray(res.data?.products) ? res.data.products : [];
                const nextIsInWishlist = nextProducts.some((p: any) => String(p?._id || p) === String(product._id));
                if (nextIsInWishlist !== isInWishlist) {
                  toggleWishlistLocal(product._id);
                }
                toast.success(nextIsInWishlist ? "Added to wishlist" : "Removed from wishlist");
              } catch (err) {
                toast.error("Could not update wishlist");
              }
            };

            void toggle();
          }}
          className={`absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-full border shadow-sm backdrop-blur hover:bg-white ${
            isInWishlist ? "border-emerald-200 bg-emerald-50 text-[#163c31]" : "border-white/75 bg-white/95 text-[#2f5f50]"
          }`}
          aria-label="Add to wishlist"
        >
          <Heart
            className={`size-4 ${isInWishlist ? "text-[#163c31]" : "text-[#2f5f50]"}`}
            fill={isInWishlist ? "#163c31" : "transparent"}
          />
        </button>

        {hasDiscount ? (
          <Badge className="absolute left-3 top-3 rounded-full bg-[#1f6b57] px-2.5 py-1 text-white">-{discountPercent}%</Badge>
        ) : null}
      </div>

      <div className="space-y-3 p-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#6a8a7f]">
            {product.category?.name || "Indoor plant"}
          </p>
          <Link href={detailsHref} className="line-clamp-1 text-base font-semibold text-[#163c31] hover:underline">
            {product.name}
          </Link>
          <p className="text-sm text-[#56756c]">Size: {product.size}</p>
        </div>

        {reviewCount > 0 ? (
          <div className="flex items-center gap-2 text-xs text-[#5a7d72]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#edf8f4] px-2 py-1">
              <Star className="size-3.5 fill-[#e0a93f] text-[#e0a93f]" />
              {rating.toFixed(1)}
            </span>
            <span>{reviewCount} reviews</span>
          </div>
        ) : (
          <p className="text-xs text-[#7a978d]">No reviews yet</p>
        )}

        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-lg font-semibold text-[#163c31]">{formatFromBase(product.price)}</p>
            {hasDiscount ? (
              <p className="text-xs text-[#7a978d] line-through">{formatFromBase(product.comparePrice as number)}</p>
            ) : null}
          </div>
          <Button
            type="button"
            className="rounded-xl bg-[#163c31] text-white hover:bg-[#0f3027]"
            onClick={async () => {
              addItem({
                productId: product._id,
                slug: product.slug,
                name: product.name,
                image,
                price: product.price,
                stock: Number(product.stock || 0),
                quantity: 1,
              });
              if (user) {
                try {
                  await addCartItemApi({ productId: product._id, quantity: 1 });
                  dispatchCartUpdated();
                } catch {
                  // Keep local cart as fallback if server sync fails.
                }
              }
              toast.success("Added to cart");
            }}
          >
            <ShoppingCart className="size-4" />
            Add
          </Button>
        </div>

        <Button asChild variant="outline" className="w-full rounded-xl border-[#d8ebe4] bg-white">
          <Link href={detailsHref}>View details</Link>
        </Button>
      </div>
    </motion.article>
  );
}
