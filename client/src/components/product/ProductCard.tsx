"use client";

import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Product } from "@/types/product";
import { useCartStore } from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";
import { addCartItemApi } from "@/features/cart/api";
import { dispatchCartUpdated } from "@/lib/cart-events";
import { productPath } from "@/lib/routes";
import { useCurrency } from "@/hooks/useCurrency";

export default function ProductCard({ product, locale }: { product: Product; locale: string }) {
  const addItem = useCartStore((s) => s.addItem);
  const replaceFromServer = useCartStore((s) => s.replaceFromServer);
  const user = useAuthStore((s) => s.user);
  const { formatFromBase } = useCurrency();
  const detailsHref = productPath(locale, product.slug);
  const availableStock = Math.max(0, Number(product.stock || 0));
  const isOutOfStock = availableStock === 0;
  const comparePrice = Number(product.comparePrice || 0);
  const hasDiscount = comparePrice > Number(product.price || 0);
  const discountPercent = hasDiscount ? Math.round(((comparePrice - Number(product.price || 0)) / comparePrice) * 100) : 0;
  return (
    <article className="rounded-xl bg-white p-4 shadow-sm border border-gray-100">
      <Link href={detailsHref}>
        <div className="relative h-44 w-full overflow-hidden rounded-lg bg-gray-100">
          <Image src={product.images?.[0] || "/images/products/placeholder.png"} alt={product.name} fill className="object-cover" />
          {hasDiscount ? (
            <span className="absolute left-2 top-2 rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-semibold text-white">-{discountPercent}%</span>
          ) : null}
        </div>
      </Link>
      <h3 className="mt-3 font-medium">{product.name}</h3>
      <div className="mt-1 flex items-end gap-2">
        <p className="text-green-600 font-semibold">{formatFromBase(product.price)}</p>
        {hasDiscount ? <p className="text-xs text-gray-400 line-through">{formatFromBase(comparePrice)}</p> : null}
      </div>
      <p className={`mt-1 text-xs font-medium ${isOutOfStock ? "text-rose-600" : "text-[#3f6e60]"}`}>
        {isOutOfStock ? "Out of Stock" : `In stock (${availableStock})`}
      </p>
      <button
        className="mt-3 w-full rounded bg-green-600 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-[#9eb6ac]"
        disabled={isOutOfStock}
        onClick={async () => {
          if (isOutOfStock) {
            toast.error("Product is out of stock");
            return;
          }

          if (user) {
            try {
              const nextCart = await addCartItemApi({ productId: product._id, quantity: 1 });
              replaceFromServer(nextCart);
              dispatchCartUpdated();
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Could not add item to cart");
              return;
            }
          } else {
            addItem({
              productId: product._id,
              slug: product.slug,
              name: product.name,
              image: product.images?.[0] || "",
              price: product.price,
              stock: availableStock,
              quantity: 1,
            });
          }

          toast.success("Added to cart");
        }}
      >
        {isOutOfStock ? "Out of stock" : "Add to cart"}
      </button>
    </article>
  );
}
