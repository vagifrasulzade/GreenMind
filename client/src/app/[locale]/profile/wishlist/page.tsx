"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/axios";
import { AccountSectionHeader } from "@/components/account/account-section-header";
import { WishlistGrid } from "@/components/sections/wishlist-grid";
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

export default function ProfileWishlistPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const t = useScopedI18n("dashboard");
  const setWishlistIds = useWishlistStore((s) => s.setIds);
  const [products, setProducts] = useState<Product[]>([]);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<{ products?: Product[] }>("/wishlist");
      const nextProducts = Array.isArray(data?.products) ? data.products : [];
      setProducts(nextProducts);
      setWishlistIds(nextProducts.map((p) => String(p?._id || "")).filter(Boolean));
    } catch {
      setProducts([]);
      setWishlistIds([]);
    }
  }, [setWishlistIds]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  return (
    <div className="space-y-8">
      <AccountSectionHeader title={t.t("wishlist")} description={t.t("wishlistPageDescription")} />
      <WishlistGrid
        locale={locale}
        products={products}
        onRemoved={(id) => setProducts((prev) => prev.filter((p) => p._id !== id))}
        onCartUpdated={load}
      />
    </div>
  );
}
