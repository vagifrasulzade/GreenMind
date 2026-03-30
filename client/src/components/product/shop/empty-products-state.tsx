import Link from "next/link";
import { Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useScopedI18n } from "@/i18n/provider";

type EmptyProductsStateProps = {
  locale: string;
  onClearFilters: () => void;
};

export function EmptyProductsState({ locale, onClearFilters }: EmptyProductsStateProps) {
  const t = useScopedI18n("products");
  const common = useScopedI18n("common");

  return (
    <div className="rounded-2xl border border-dashed border-[#d2e7df] bg-[#f8fcfa] px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[#e8f5f0] text-[#2d6b58]">
        <Leaf className="size-7" />
      </div>
      <h3 className="text-xl font-semibold text-[#163c31]">{t.t("emptyTitle")}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#5f7f74]">
        {t.t("emptyDescription")}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" className="rounded-xl bg-[#163c31] text-white hover:bg-[#0f3027]" onClick={onClearFilters}>
          {common.t("clearFilters")}
        </Button>
        <Button asChild type="button" variant="outline" className="rounded-xl border-[#d2e7df] bg-white">
          <Link href={`/${locale}`}>{t.t("backToHome")}</Link>
        </Button>
      </div>
    </div>
  );
}
