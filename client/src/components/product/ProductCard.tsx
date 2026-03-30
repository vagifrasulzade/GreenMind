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
  const user = useAuthStore((s) => s.user);
  const { formatFromBase } = useCurrency();
  const detailsHref = productPath(locale, product.slug);
  return (
    <article className="rounded-xl bg-white p-4 shadow-sm border border-gray-100">
      <Link href={detailsHref}>
        <div className="relative h-44 w-full overflow-hidden rounded-lg bg-gray-100">
          <Image src={product.images?.[0] || "/images/products/placeholder.png"} alt={product.name} fill className="object-cover" />
        </div>
      </Link>
      <h3 className="mt-3 font-medium">{product.name}</h3>
      <p className="text-green-600 font-semibold">{formatFromBase(product.price)}</p>
      <button
        className="mt-3 w-full rounded bg-green-600 px-3 py-2 text-sm text-white"
        onClick={async () => {
          addItem({
            productId: product._id,
            slug: product.slug,
            name: product.name,
            image: product.images?.[0] || "",
            price: product.price,
            stock: Number(product.stock || 0),
            quantity: 1,
          });
          if (user) {
            try {
              await addCartItemApi({ productId: product._id, quantity: 1 });
              dispatchCartUpdated();
            } catch {
              // Local cart remains available if API sync fails.
            }
          }
          toast.success("Added to cart");
        }}
      >
        Add to cart
      </button>
    </article>
  );
}
