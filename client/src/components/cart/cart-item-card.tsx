import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { CartApiItem } from "@/features/cart/types";
import type { CartItemIdentity } from "@/store/cart.store";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { productPath } from "@/lib/routes";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

type CartItemCardProps = {
  locale: string;
  item: CartApiItem;
  pending?: boolean;
  onQuantityChange: (productId: string, quantity: number, identity?: CartItemIdentity) => void;
  onRemove: (productId: string, identity?: CartItemIdentity) => void;
  onMoveToWishlist?: (productId: string, identity?: CartItemIdentity) => void;
};

export function CartItemCard({
  locale,
  item,
  pending = false,
  onQuantityChange,
  onRemove,
  onMoveToWishlist,
}: CartItemCardProps) {
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("cart");
  const imageSrc = item.image || "/images/products/placeholder.png";
  const detailsHref = productPath(locale, item.slug);
  const identity: CartItemIdentity = { variantId: item.variantId, size: item.size, sku: item.sku };
  const stockValue = typeof item.stock === "number" ? Math.max(0, item.stock) : undefined;
  const isOutOfStock = typeof stockValue === "number" ? stockValue === 0 : false;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="group rounded-2xl border border-[#e0efe9] bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(20,71,57,0.08)]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
        <Link href={detailsHref} className="relative block h-24 w-full overflow-hidden rounded-xl bg-[#f3faf7] sm:h-28 sm:w-28">
          <Image
            src={imageSrc}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 100vw, 112px"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6d8f83]">{item.category}</p>
          <Link href={detailsHref} className="mt-1 line-clamp-2 text-base font-semibold text-[#163c31] hover:underline">
            {item.title}
          </Link>
          {item.size ? <p className="mt-1 text-sm text-[#55766b]">{t.t("size")}: {item.size}</p> : null}
          {item.sku ? <p className="mt-1 text-xs text-[#6f9084]">SKU: {item.sku}</p> : null}
          {isOutOfStock ? (
            <p className="mt-1 text-xs font-semibold text-rose-600">Out of stock</p>
          ) : stockValue !== undefined ? (
            <p className="mt-1 text-xs text-[#5d7b71]">Stock: {stockValue}</p>
          ) : null}
          <p className="mt-2 text-sm font-medium text-[#2f6b59]">{t.t("unit")}: {formatFromBase(item.price)}</p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={item.quantity}
              disabled={pending || isOutOfStock}
              max={typeof item.stock === "number" ? item.stock : undefined}
              onChange={(nextQty) => onQuantityChange(item.productId, nextQty, identity)}
            />

            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pending}
              className="h-8 rounded-lg px-2.5 text-[#4f7267] hover:bg-[#eef8f4]"
              onClick={() => onMoveToWishlist?.(item.productId, identity)}
            >
              <Heart className="size-4" />
              {t.t("moveToWishlist")}
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
          <p className="text-lg font-semibold text-[#163c31]">{formatFromBase(item.lineTotal)}</p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pending}
            className="h-8 rounded-lg px-2.5 text-[#b44e4e] hover:bg-[#fff3f3]"
            onClick={() => onRemove(item.productId, identity)}
          >
            <Trash2 className="size-4" />
            {t.t("remove")}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}