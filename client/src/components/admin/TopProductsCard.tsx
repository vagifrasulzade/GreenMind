import Image from "next/image";

import { StatusBadge } from "@/components/admin/StatusBadge";
import type { ProductRow } from "@/components/admin/admin-data";
import { useScopedI18n } from "@/i18n/provider";
import { normalizeImageSrc } from "@/lib/utils";

type TopProductsCardProps = {
  products: ProductRow[];
};

export function TopProductsCard({ products }: TopProductsCardProps) {
  const t = useScopedI18n("admin");
  return (
    <section className="flex h-full min-h-21.25 flex-col rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{t.t("topProducts")}</h3>
        <span className="rounded-lg bg-zinc-50 px-2.5 py-1 text-xs text-zinc-500">{t.t("thisWeek")}</span>
      </div>
      <div className="space-y-2.5">
        {products.slice(0, 4).map((product) => (
          <article
            key={product.id}
            className="grid min-h-18 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-zinc-100 px-3 py-2.5 transition hover:bg-zinc-50/80"
          >
            <Image
              src={normalizeImageSrc(product.image)}
              alt={product.name}
              width={56}
              height={56}
              className="h-12 w-12 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold leading-5 text-zinc-900">{product.name}</p>
              <p className="truncate text-xs leading-4 text-zinc-500">
                {product.sales.toLocaleString()} {t.t("salesShort")} · {product.revenue}
              </p>
            </div>
            <StatusBadge status={product.status} />
          </article>
        ))}
        {products.length === 0 ? (
          <p className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-4 text-sm text-zinc-500">{t.t("noTopProducts")}</p>
        ) : null}
      </div>
    </section>
  );
}
