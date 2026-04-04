import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CartSummary } from "@/features/cart/types";
import { CouponForm } from "@/components/cart/coupon-form";
import { localizedPath } from "@/lib/routes";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

type CartSummaryCardProps = {
  locale: string;
  itemCount: number;
  summary: CartSummary;
  couponCode: string;
  checkoutHref?: string;
  couponLoading?: boolean;
  checkoutDisabled?: boolean;
  checkoutDisabledReason?: string;
  onCouponCodeChange: (value: string) => void;
  onApplyCoupon: () => void;
};

export function CartSummaryCard({
  locale,
  itemCount,
  summary,
  couponCode,
  checkoutHref,
  couponLoading = false,
  checkoutDisabled = false,
  checkoutDisabledReason,
  onCouponCodeChange,
  onApplyCoupon,
}: CartSummaryCardProps) {
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("cart");
  const safeCheckoutHref = checkoutHref || localizedPath(locale, "checkout");

  return (
    <aside className="rounded-2xl border border-[#dbece6] bg-white p-5 shadow-[0_16px_36px_rgba(20,71,57,0.08)] lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold text-[#163c31]">{t.t("orderSummary")}</h2>
      <p className="mt-1 text-sm text-[#5d7d72]">{t.t("itemsInCart", { count: itemCount })}</p>

      <div className="mt-4">
        <CouponForm
          value={couponCode}
          loading={couponLoading}
          disabled={checkoutDisabled}
          onChange={onCouponCodeChange}
          onApply={onApplyCoupon}
        />
      </div>

      <div className="mt-5 space-y-2.5 rounded-xl border border-[#e2f0ea] bg-[#f8fdfb] p-4 text-sm">
        <div className="flex items-center justify-between text-[#2d5549]">
          <span>{t.t("subtotal")}</span>
          <span>{formatFromBase(summary.subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-[#2d5549]">
          <span>{t.t("shipping")}</span>
          <span>{formatFromBase(summary.shipping)}</span>
        </div>
        <div className="flex items-center justify-between text-[#2d5549]">
          <span>{t.t("discount")}</span>
          <span>-{formatFromBase(summary.discount)}</span>
        </div>
        <div className="mt-1 border-t border-[#dceee7] pt-2.5 text-base font-semibold text-[#163c31]">
          <div className="flex items-center justify-between">
            <span>{t.t("total")}</span>
            <span>{formatFromBase(summary.total)}</span>
          </div>
        </div>
      </div>

      <Button
        asChild
        className="mt-5 h-11 w-full rounded-xl bg-[#0aa63f] text-base font-semibold text-white! hover:bg-[#079538] disabled:cursor-not-allowed disabled:bg-[#8ac9a1]"
        disabled={checkoutDisabled}
      >
        <Link href={safeCheckoutHref}>{t.t("proceedToCheckout")}</Link>
      </Button>

      {checkoutDisabled && checkoutDisabledReason ? (
        <p className="mt-2 text-xs font-medium text-rose-600">{checkoutDisabledReason}</p>
      ) : null}

      <div className="mt-4 flex items-center gap-2 text-xs text-[#54776b]">
        <ShieldCheck className="size-4 text-[#2d8b6e]" />
        {t.t("secureCheckoutNote")}
      </div>
    </aside>
  );
}