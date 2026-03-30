"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/layout/Container";
import { getBestSelling } from "@/features/products/api";
import { BestSellingCarousel } from "./BestSellingCarousel";
import { useScopedI18n } from "@/i18n/provider";

export default function BestSellingSection({ locale }: { locale: string }) {
  const t = useScopedI18n("home");
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<
    Array<{
      id: string;
      slug: string;
      name: string;
      categoryName?: string;
      stock?: number;
      price: number;
      image: string;
    }>
  >([]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const data = await getBestSelling(8);
        if (cancelled) return;

        setItems(
          (data.items || []).map((item) => ({
            id: item._id,
            slug: item.slug,
            name: item.title,
            categoryName: item.category?.name,
            stock: item.stock,
            price: item.price,
            image: item.image,
          }))
        );
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="grid gap-8 xl:grid-cols-[0.8fr_2.2fr]">
          <div>
            <h2 className="max-w-[10ch] text-4xl font-extrabold leading-tight text-black">{t.t("bestSelling.title")}</h2>
            <p className="mt-4 max-w-xs text-[15px] text-gray-500">{t.t("bestSelling.subtitle")}</p>
            <Link
              href={`/${locale}/products?bestSeller=true`}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#DCEFEA] px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#CFE5E0]"
            >
              {t.t("bestSelling.seeMore")} <ArrowRight size={16} />
            </Link>
          </div>

          <div className="lg:col-span-8">
            {loading ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={`best-selling-loading-${idx}`} className="animate-pulse rounded-3xl border border-[#E3EFEC] bg-white p-3">
                    <div className="h-72 rounded-2xl bg-[#e7f1ed]" />
                    <div className="mt-4 h-5 w-2/3 rounded bg-[#e7f1ed]" />
                    <div className="mt-2 h-4 w-1/3 rounded bg-[#ecf4f1]" />
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="grid min-h-56 place-items-center rounded-3xl border border-dashed border-[#cfe2dc] bg-[#f5fbf8] p-8 text-center">
                <div>
                      <p className="text-lg font-semibold text-[#20483c]">{t.t("bestSelling.emptyTitle")}</p>
                      <p className="mt-2 text-sm text-[#5f7f74]">{t.t("bestSelling.emptyDescription")}</p>
                </div>
              </div>
            ) : (
              <BestSellingCarousel locale={locale} items={items} />
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
