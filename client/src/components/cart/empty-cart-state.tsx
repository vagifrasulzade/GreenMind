import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { productsPath } from "@/lib/routes";
import { useScopedI18n } from "@/i18n/provider";

type EmptyCartStateProps = {
  locale: string;
};

export function EmptyCartState({ locale }: EmptyCartStateProps) {
  const continueHref = productsPath(locale);
  const t = useScopedI18n("cart");

  return (
    <div className="rounded-2xl border border-[#deeee8] bg-white px-6 py-12 text-center shadow-sm">
      <div className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-[#eef8f4] text-[#2b6d5a]">
        <ShoppingBag className="size-7" />
      </div>
      <h2 className="mt-4 text-2xl font-semibold text-[#163c31]">{t.t("empty")}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#63857a]">
        {t.t("emptyDescription")}
      </p>

      <Button asChild className="mt-6 h-11 rounded-xl bg-[#163c31] px-6 !text-white hover:bg-[#0f3027]">
        <Link href={continueHref}>{t.t("continueShopping")}</Link>
      </Button>
    </div>
  );
}