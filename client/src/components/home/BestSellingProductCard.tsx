"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

type BestSellingProductCardProps = {
  locale: string;
  slug: string;
  name: string;
  categoryName?: string;
  stock?: number;
  price: number;
  image: string;
};

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function BestSellingProductCard({ locale, slug, name, categoryName, stock, price, image }: BestSellingProductCardProps) {
  const stockLabel = typeof stock === "number" ? (stock > 0 ? `${stock} in stock` : "Out of stock") : null;

  return (
    <motion.article
      className="group rounded-3xl border border-[#E3EFEC] bg-white p-3 shadow-[0_14px_24px_rgba(0,0,0,0.06)]"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <Link href={`/${locale}/product/${slug}`}>
        <div className="relative overflow-hidden rounded-2xl">
          <Image
            src={image}
            alt={name}
            width={720}
            height={900}
            className="h-72 w-full rounded-2xl object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            loading="lazy"
          />
        </div>
        {categoryName ? (
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#5f8578]">{categoryName}</p>
        ) : null}
        <h3 className="mt-1 text-lg font-bold text-black">{name}</h3>
        <div className="mt-1 flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-500">{usd.format(price)}</p>
          {stockLabel ? <span className="text-xs font-medium text-[#4f7769]">{stockLabel}</span> : null}
        </div>
      </Link>
    </motion.article>
  );
}
