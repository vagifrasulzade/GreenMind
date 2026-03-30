"use client";

import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CouponForm } from "@/components/cart/coupon-form";
import type { CartPayload, CartApiItem, CartSummary } from "@/features/cart/types";
import { cn } from "@/lib/utils";
import type { CheckoutStep } from "@/features/checkout/types";
import type { SavedAddress } from "@/components/sections/address-list";
import { useCurrency } from "@/hooks/useCurrency";
import { useScopedI18n } from "@/i18n/provider";

type CheckoutOrderSummaryPanelProps = {
  step: CheckoutStep;
  cart: CartPayload | null;
  couponCode: string;
  couponLoading: boolean;
  onCouponCodeChange: (value: string) => void;
  onApplyCoupon: () => void;
  placeOrderDisabled: boolean;
  placeOrderLoading: boolean;
  onPlaceOrder: () => void;
  cartItemsCount: number;
  /** Used to show a small line of selected address context. */
  shippingAddress?: SavedAddress | null;
};

function SummaryRow({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={cn("text-[#5f7f74]", bold && "font-semibold text-[#163c31]")}>{label}</span>
      <span className={cn("text-[#163c31]", bold && "font-bold")}>{value}</span>
    </div>
  );
}

function CartItemMini({ item }: { item: CartApiItem }) {
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("checkout");
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#e8f2ee] bg-white p-3">
      <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-[#f3faf7]">
        <Image
          src={item.image || "/images/products/placeholder.png"}
          alt={item.title}
          fill
          sizes="64px"
          className="object-cover object-center"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[#163c31]">{item.title}</p>
        <p className="mt-1 text-xs text-[#56756c]">
          {t.t("summary.size")}: {item.size || t.t("summary.standard")} · {t.t("summary.qty")}: {item.quantity}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold text-[#163c31]">{formatFromBase(item.lineTotal)}</p>
      </div>
    </div>
  );
}

export function CheckoutOrderSummaryPanel({
  step,
  cart,
  couponCode,
  couponLoading,
  onCouponCodeChange,
  onApplyCoupon,
  placeOrderDisabled,
  placeOrderLoading,
  onPlaceOrder,
  cartItemsCount,
  shippingAddress,
}: CheckoutOrderSummaryPanelProps) {
  const { formatFromBase } = useCurrency();
  const t = useScopedI18n("checkout");
  const summary: CartSummary | null = cart?.summary ?? null;

  const getItemKey = (item: CartApiItem) => {
    const variantId = String(item.variantId || "").trim();
    const sku = String(item.sku || "").trim().toLowerCase();
    const size = String(item.size || "").trim().toLowerCase();
    return `${item.productId}::${variantId}::${sku}::${size}`;
  };

  const canPlace = step === 5 && cart && cart.items.length > 0;
  const buttonLabel = step < 5 ? t.t("summary.continueInCheckout") : t.t("summary.placeOrder");

  const hasDiscount = Boolean(summary && summary.discount > 0);

  const shippingLine = summary ? (summary.shipping === 0 ? t.t("summary.free") : formatFromBase(summary.shipping)) : "-";
  const discountLine = summary ? (hasDiscount ? `-${formatFromBase(summary.discount)}` : formatFromBase(0)) : "-";

  const buttonDisabled = !canPlace || placeOrderDisabled || placeOrderLoading;

  return (
    <aside className="rounded-2xl border border-[#dbece6] bg-white p-5 shadow-[0_16px_36px_rgba(20,71,57,0.08)] lg:sticky lg:top-24">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#163c31]">{t.t("summary.orderSummary")}</h2>
          <p className="mt-1 text-sm text-[#5d7d72]">
            {t.t("summary.itemsInCart", { count: cartItemsCount })}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {shippingAddress ? (
          <div className="rounded-2xl border border-[#e8f2ee] bg-[#fbfefd] px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6a8a7f]">{t.t("summary.shipping")}</p>
            <p className="mt-1 truncate text-sm font-semibold text-[#163c31]">{shippingAddress.label}</p>
          </div>
        ) : null}

        <CouponForm
          value={couponCode}
          loading={couponLoading}
          disabled={!cart || cart.items.length === 0}
          onChange={onCouponCodeChange}
          onApply={onApplyCoupon}
        />

        <div className="space-y-2">
          {cart?.items?.length
            ? cart.items.slice(0, 5).map((it) => <CartItemMini key={getItemKey(it)} item={it} />)
            : null}
          {cart && cart.items.length > 5 ? (
            <p className="text-xs text-[#56756c]">{t.t("summary.moreItems", { count: cart.items.length - 5 })}</p>
          ) : null}
        </div>

        <div className="rounded-2xl border border-[#e2f0ea] bg-[#f8fdfb] p-4">
          <SummaryRow label={t.t("summary.subtotal")} value={summary ? formatFromBase(summary.subtotal) : "-"} />
          <div className="mt-2" />
          <SummaryRow label={t.t("summary.shipping")} value={shippingLine} />
          <div className="mt-2" />
          <SummaryRow label={t.t("summary.discount")} value={hasDiscount ? discountLine : formatFromBase(0)} />
          <div className="mt-3 border-t border-[#dceee7] pt-3">
            <div className="flex items-center justify-between text-base font-semibold text-[#163c31]">
              <span>{t.t("summary.total")}</span>
              <span>{summary ? formatFromBase(summary.total) : "-"}</span>
            </div>
          </div>
        </div>

        <Button
          type="button"
          className="mt-3 h-11 w-full rounded-xl bg-[#0aa63f] text-base font-semibold text-white! hover:bg-[#079538] disabled:cursor-not-allowed disabled:bg-[#8ac9a1]"
          disabled={buttonDisabled}
          onClick={onPlaceOrder}
        >
          {placeOrderLoading ? "Placing…" : buttonLabel}
        </Button>

        <div className="mt-3 flex items-center gap-2 text-xs text-[#54776b]">
          <ShieldCheck className="size-4 text-[#2d8b6e]" />
          {t.t("summary.secureCheckoutNote")}
        </div>

        {step < 5 ? (
          <p className="text-xs text-[#56756c]">
            {t.t("summary.completeStepsHint")}
          </p>
        ) : null}
      </div>
    </aside>
  );
}

