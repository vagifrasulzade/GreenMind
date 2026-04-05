"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft } from "lucide-react";

import Container from "@/components/layout/Container";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { getCartApi, getGuestCartItemsForSync, syncGuestCartToServerWithFallback } from "@/features/cart/api";
import type { CartPayload } from "@/features/cart/types";
import { placeOrder } from "@/features/orders/api";
import { dispatchCartUpdated } from "@/lib/cart-events";
import { getAddresses } from "@/lib/account-api";
import { getCardsApi } from "@/features/payments/cards/api";

import type { CheckoutAddressSelection, CheckoutContact, CheckoutPaymentSelection, CheckoutStep } from "@/features/checkout/types";
import { CheckoutContactStep } from "@/components/checkout/CheckoutContactStep";
import { AddressCardsStep } from "@/components/checkout/AddressCardsStep";
import { CheckoutOrderSummaryPanel } from "@/components/checkout/CheckoutOrderSummaryPanel";
import { CheckoutPaymentStep } from "@/components/checkout/CheckoutPaymentStep";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";

import type { SavedAddress } from "@/components/sections/address-list";
import type { SavedCard } from "@/features/payments/cards/types";
import { setCouponApi } from "@/features/cart/api";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import { useScopedI18n } from "@/i18n/provider";
import { useRef } from "react";

type ContactDraft = CheckoutContact;

const EMPTY_CONTACT: ContactDraft = { fullName: "", email: "", phone: "" };

function formatAddressPreview(address: SavedAddress | null) {
  if (!address) return null;
  return `${address.line1}${address.line2 ? `, ${address.line2}` : ""}, ${address.city} ${address.zip}, ${address.country}`;
}

function formatPaymentLabel(selection: CheckoutPaymentSelection, savedCards: SavedCard[]) {
  if (selection.type === "cod") return { title: "cod", subtitle: "cod_subtitle" };
  if (selection.type === "saved-card") {
    const card = savedCards.find((c) => c._id === selection.cardId) ?? null;
    if (!card) return { title: "card_payment", subtitle: "selected_card_not_found" };
    return {
      title: `${card.brand.toUpperCase()} •••• ${card.last4}`,
      subtitle: `Exp ${String(card.expMonth).padStart(2, "0")}/${card.expYear}`,
    };
  }

  const normalized = selection.draft.cardNumber.replace(/\s+/g, "");
  const last4 = normalized.slice(-4) || "----";
  const brand = /^4/.test(normalized)
    ? "visa"
    : /^5[1-5]/.test(normalized)
      ? "mastercard"
      : /^(34|37)/.test(normalized)
        ? "amex"
        : "card";

  return {
    title: `${brand.toUpperCase()} •••• ${last4}`,
    subtitle:
      selection.draft.expMonth && selection.draft.expYear
        ? `Exp ${String(selection.draft.expMonth).padStart(2, "0")}/${selection.draft.expYear}`
        : "exp_date_missing",
  };
}

export default function CheckoutPage({ params }: { params: { locale: string } }) {
  const t = useScopedI18n("checkout");
  const routeParams = useParams<{ locale: string }>();
  const locale = routeParams?.locale || params?.locale || "en";
  const router = useRouter();
  const clearCart = useCartStore((s) => s.clear);
  const replaceFromServer = useCartStore((s) => s.replaceFromServer);

  const { user, me } = useAuthStore();
  const userKey = String(
    user?.id || (user as { _id?: string } | null)?._id || user?.email || ""
  ).trim();
  const [authResolved, setAuthResolved] = useState(false);

  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartPayload | null>(null);

  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [paymentCardsLoading, setPaymentCardsLoading] = useState(true);
  const [savedCards, setSavedCards] = useState<SavedCard[]>([]);

  const [step, setStep] = useState<CheckoutStep>(1);

  const [contact, setContact] = useState<ContactDraft>(EMPTY_CONTACT);

  const [addressSelection, setAddressSelection] = useState<CheckoutAddressSelection>({
    shippingAddressId: null,
    billingAddressId: null,
    billingSameAsShipping: true,
  });

  const [paymentSelection, setPaymentSelection] = useState<CheckoutPaymentSelection | null>(null);

  const [couponCode, setCouponCodeLocal] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const [placeOrderLoading, setPlaceOrderLoading] = useState(false);
  const hasSyncedGuestCartRef = useRef(false);
  const tRef = useRef(t);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const selectedShipping = useMemo(
    () => addresses.find((a) => a._id === addressSelection.shippingAddressId) ?? null,
    [addresses, addressSelection.shippingAddressId]
  );
  const selectedBilling = useMemo(
    () => addresses.find((a) => a._id === addressSelection.billingAddressId) ?? null,
    [addresses, addressSelection.billingAddressId]
  );

  const reloadAddresses = useCallback(async () => {
    setAddressesLoading(true);
    try {
      const data = (await getAddresses()) as SavedAddress[];
      setAddresses(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("errors.couldNotLoadAddresses"));
      setAddresses([]);
    } finally {
      setAddressesLoading(false);
    }
  }, []);

  const reloadCards = useCallback(async () => {
    setPaymentCardsLoading(true);
    try {
      const cards = await getCardsApi();
      setSavedCards(Array.isArray(cards) ? cards : []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("errors.couldNotLoadSavedCards"));
      setSavedCards([]);
    } finally {
      setPaymentCardsLoading(false);
    }
  }, []);

  const reloadCart = useCallback(async () => {
    setCartLoading(true);
    setCartError(null);
    try {
      const guestSnapshot = getGuestCartItemsForSync();
      const shouldMergeGuestCart = Boolean(userKey) && !hasSyncedGuestCartRef.current && guestSnapshot.length > 0;

      if (shouldMergeGuestCart) {
        try {
          const mergedCart = await syncGuestCartToServerWithFallback(guestSnapshot);
          useCartStore.getState().clear();
          setCart(mergedCart);
          setCouponCodeLocal(mergedCart.coupon || "");
          replaceFromServer(mergedCart);
          dispatchCartUpdated();
          hasSyncedGuestCartRef.current = true;
          return;
        } catch {
          toast.error("Could not merge your guest cart after login.");
        }
      }

      const nextCart = await getCartApi();

      setCart(nextCart);
      setCouponCodeLocal(nextCart.coupon || "");
      replaceFromServer(nextCart);
      dispatchCartUpdated();
      hasSyncedGuestCartRef.current = true;
    } catch (e) {
      const axiosMessage = isAxiosError(e)
        ? (e.response?.data as { message?: string } | undefined)?.message
        : "";
      toast.error(axiosMessage || (e instanceof Error ? e.message : tRef.current.t("errors.couldNotLoadCart")));
      setCartError(tRef.current.t("errors.couldNotLoadCartRetry"));
      setCart(null);
    } finally {
      setCartLoading(false);
    }
  }, [replaceFromServer, userKey]);

  // Load session user once and only then gate redirects.
  useEffect(() => {
    void (async () => {
      try {
        await me();
      } finally {
        setAuthResolved(true);
      }
    })();
  }, [me]);

  // Gate checkout to authenticated users.
  useEffect(() => {
    if (!authResolved) return;
    if (!user) {
      const next = encodeURIComponent(`/${locale}/checkout`);
      router.replace(`/${locale}/auth/login?next=${next}`);
    }
  }, [authResolved, user, router, locale]);

  // Prefill contact and load checkout data.
  useEffect(() => {
    if (!userKey || !user) return;
    setContact({
      fullName: user.name ?? "",
      email: user.email ?? "",
      phone: user.phone ?? "",
    });

    void Promise.all([reloadCart(), reloadAddresses(), reloadCards()]);
  }, [userKey, reloadCart, reloadAddresses, reloadCards]);

  useEffect(() => {
    hasSyncedGuestCartRef.current = false;
  }, [userKey]);

  useEffect(() => {
    if (addressSelection.billingSameAsShipping) {
      setAddressSelection((s) => ({ ...s, billingAddressId: s.shippingAddressId }));
    }
  }, [addressSelection.billingSameAsShipping, addressSelection.shippingAddressId]);

  // If an address was deleted or re-ordered, keep selections consistent.
  useEffect(() => {
    if (!addresses.length) return;
    const hasShipping = addressSelection.shippingAddressId ? addresses.some((a) => a._id === addressSelection.shippingAddressId) : false;
    if (addressSelection.shippingAddressId && !hasShipping) {
      const next = addresses.find((a) => a.isDefault)?._id ?? addresses[0]._id;
      setAddressSelection((s) => ({ ...s, shippingAddressId: next, billingAddressId: s.billingSameAsShipping ? next : s.billingAddressId }));
    }
  }, [addresses, addressSelection.shippingAddressId, addressSelection.billingSameAsShipping]);

  useEffect(() => {
    if (!addresses.length) return;
    if (addressSelection.billingSameAsShipping) return;
    const hasBilling = addressSelection.billingAddressId ? addresses.some((a) => a._id === addressSelection.billingAddressId) : false;
    if (addressSelection.billingAddressId && !hasBilling) {
      const next = addresses.find((a) => a.isDefault)?._id ?? addresses[0]._id;
      setAddressSelection((s) => ({ ...s, billingAddressId: next }));
    }
  }, [addresses, addressSelection.billingAddressId, addressSelection.billingSameAsShipping]);

  // Ensure payment defaults (COD) so “Continue” can be enabled instantly.
  useEffect(() => {
    if (step >= 4 && paymentSelection === null) setPaymentSelection({ type: "cod" });
  }, [step, paymentSelection]);

  const itemsCount = cart?.items.reduce((acc, it) => acc + it.quantity, 0) ?? 0;
  const hasUnavailableItems = Boolean(
    cart?.items.some((item) => {
      if (typeof item.stock !== "number") return false;
      const available = Math.max(0, Number(item.stock || 0));
      return available === 0 || Number(item.quantity || 0) > available;
    })
  );

  const shippingStepReady = Boolean(selectedShipping);
  const billingStepReady = addressSelection.billingSameAsShipping ? Boolean(selectedShipping) : Boolean(selectedBilling);
  const paymentStepReady = useMemo(() => {
    if (!paymentSelection) return false;
    if (paymentSelection.type === "cod") return true;
    if (paymentSelection.type === "saved-card") {
      return savedCards.some((c) => c._id === paymentSelection.cardId);
    }
    const d = paymentSelection.draft;
    const normalized = d.cardNumber.replace(/\s+/g, "");
    const isCardNumberOk = /^\d{16}$/.test(normalized);
    const isCvvOk = /^\d{3,4}$/.test(d.cvv);
    return Boolean(d.cardholderName.trim()) && Boolean(d.expMonth) && Boolean(d.expYear) && isCardNumberOk && isCvvOk;
  }, [paymentSelection, savedCards]);

  const reviewStepReady = Boolean(shippingStepReady && billingStepReady && paymentStepReady && cart && cart.items.length > 0);
  const placeOrderBlockedByStock = hasUnavailableItems;

  const applyCoupon = async () => {
    const normalized = couponCode.trim().toUpperCase();
    setCouponLoading(true);
    try {
      const next = await setCouponApi(normalized);
      setCart(next);
      toast.success(normalized ? t.t("couponApplied") : t.t("couponRemoved"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("errors.couldNotApplyCoupon"));
    } finally {
      setCouponLoading(false);
    }
  };

  const onPlaceOrder = async () => {
    if (!cart) return;
    if (placeOrderBlockedByStock) {
      toast.error("Some items are out of stock. Please update your cart.");
      return;
    }
    if (!selectedShipping) {
      toast.error(t.t("errors.selectShippingAddress"));
      return;
    }
    if (!paymentSelection) {
      toast.error(t.t("errors.selectPaymentMethod"));
      return;
    }
    if (paymentSelection.type === "new-card") {
      const d = paymentSelection.draft;
      const normalized = d.cardNumber.replace(/\s+/g, "");
      const isCardNumberOk = /^\d{16}$/.test(normalized);
      const isCvvOk = /^\d{3,4}$/.test(d.cvv);
      if (!d.cardholderName.trim() || !d.expMonth || !d.expYear || !isCardNumberOk || !isCvvOk) {
        toast.error(t.t("errors.enterCompleteCardDetails"));
        return;
      }
    }
    if (!contact.fullName || !contact.email || !contact.phone) {
      toast.error(t.t("errors.completeContactDetails"));
      return;
    }

    const paymentMethod =
      paymentSelection.type === "cod" ? "cod" : paymentSelection.type === "saved-card" ? `card:${paymentSelection.cardId}` : "card";

    const shippingAddressPayload = {
      fullName: contact.fullName || selectedShipping.fullName,
      email: contact.email,
      phone: contact.phone || selectedShipping.phone,
      street: selectedShipping.line1,
      city: selectedShipping.city,
      zip: selectedShipping.zip,
      country: selectedShipping.country,
      state: selectedShipping.state || "",
    };

    setPlaceOrderLoading(true);
    try {
      const order = await placeOrder({ shippingAddress: shippingAddressPayload, paymentMethod });
      try {
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(
            "gm:last-order",
            JSON.stringify({
              _id: order?._id,
              status: order?.status,
              paymentMethod: order?.paymentMethod,
              trackingNumber: order?.trackingNumber,
              createdAt: order?.createdAt,
              shippingAddress: order?.shippingAddress,
              items: order?.items,
              total: order?.total,
              shippingFee: order?.shippingFee,
            })
          );
        }
      } catch {
        // Non-critical: success page can still fetch from API.
      }
      clearCart();
      dispatchCartUpdated();
      toast.success(t.t("orderPlaced"));
      const trackingNumber = String(order?.trackingNumber || "").trim();
      const orderId = String(order?._id || "").trim();
      if (orderId) {
        const params = new URLSearchParams({ orderId });
        if (trackingNumber) params.set("tracking", trackingNumber);
        router.replace(`/${locale}/checkout/success?${params.toString()}`);
      } else {
        router.replace(`/${locale}/orders`);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("errors.orderFailed"));
    } finally {
      setPlaceOrderLoading(false);
    }
  };

  return (
    <main className="bg-[#f2f5f1]">
      <Container>
        <div className="py-7 sm:py-9 lg:py-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5e7b6f]">Secure Checkout</p>
              <h1 className="text-3xl font-semibold tracking-tight text-[#1f3f33] sm:text-4xl">{t.t("title")}</h1>
              <p className="text-sm text-[#5d776b] sm:text-base">{t.t("subtitle")}</p>
            </div>
            <div className="flex items-center justify-end gap-2">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 rounded-full border border-[#d5e2db] bg-[#f9fcfa] px-4 text-[#234739] hover:bg-[#eef5f1]"
                  onClick={() => setStep((s) => (s > 1 ? ((s - 1) as CheckoutStep) : s))}
                >
                  <ArrowLeft className="mr-2 size-4" />
                  {t.t("back")}
                </Button>
              ) : null}
            </div>
          </div>

          {cartLoading ? (
            <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
              <div className="space-y-4">
                <div className="h-10 w-56 animate-pulse rounded-2xl bg-white" />
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 animate-pulse rounded-3xl border border-[#d9e5de] bg-white" />
                ))}
              </div>
              <div className="h-85 animate-pulse rounded-3xl border border-[#d9e5de] bg-white" />
            </div>
          ) : cartError ? (
            <div className="mt-6 rounded-3xl border border-[#ead7d7] bg-white px-4 py-3 text-sm text-[#9c4343]">{cartError}</div>
          ) : (
            <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
              <section className="space-y-4">
                <CheckoutStepper currentStep={step} />

                {step === 1 ? (
                  <div className="rounded-3xl border border-[#d9e5de] bg-white p-5 shadow-[0_6px_18px_rgba(28,67,52,0.06)] sm:p-6">
                    <CheckoutContactStep
                      initialValues={contact}
                      onContinue={(values) => {
                        setContact(values);
                        setStep(2);
                      }}
                      disabled={addressesLoading || !cart || cart.items.length === 0}
                    />
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="space-y-4 rounded-3xl border border-[#d9e5de] bg-white p-5 shadow-[0_6px_18px_rgba(28,67,52,0.06)] sm:p-6">
                    <AddressCardsStep
                      title={t.t("shippingAddress")}
                      description={t.t("shippingAddressDescription")}
                      addresses={addresses}
                      selectedAddressId={addressSelection.shippingAddressId}
                      onSelectAddressId={(id) => setAddressSelection((s) => ({ ...s, shippingAddressId: id }))}
                      onReload={reloadAddresses}
                      tone="shipping"
                    />

                    <div className="flex gap-3">
                      <Button
                        type="button"
                        className="h-12 flex-1 rounded-2xl bg-[#1f5a45] text-[15px] font-semibold text-white hover:bg-[#184a39]"
                        disabled={!shippingStepReady || addressesLoading}
                        onClick={() => setStep(3)}
                      >
                        {t.t("continueToBilling")}
                      </Button>
                    </div>
                  </div>
                ) : null}

                {step === 3 ? (
                  <div className="space-y-4 rounded-3xl border border-[#d9e5de] bg-white p-5 shadow-[0_6px_18px_rgba(28,67,52,0.06)] sm:p-6">
                    <div className="rounded-2xl border border-[#d9e5de] bg-[#f8fbf8] p-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-0.5">
                          <p className="text-sm font-semibold text-[#163c31]">{t.t("billingAddress")}</p>
                          <p className="text-sm text-[#5f7f74]">{t.t("billingAddressDescription")}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Switch
                            checked={addressSelection.billingSameAsShipping}
                            onCheckedChange={(checked) => {
                              setAddressSelection((s) => ({
                                ...s,
                                billingSameAsShipping: checked,
                                billingAddressId: checked ? s.shippingAddressId : s.billingAddressId,
                              }));
                            }}
                          />
                          <span className="text-sm font-medium text-[#2f6b59]">
                            {addressSelection.billingSameAsShipping ? t.t("sameAsShipping") : t.t("differentBilling")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {!addressSelection.billingSameAsShipping ? (
                      <AddressCardsStep
                        title={t.t("billingAddress")}
                        description={t.t("billingAddressSelectDescription")}
                        addresses={addresses}
                        selectedAddressId={addressSelection.billingAddressId}
                        onSelectAddressId={(id) => setAddressSelection((s) => ({ ...s, billingAddressId: id }))}
                        onReload={reloadAddresses}
                        tone="billing"
                      />
                    ) : (
                      <div className="rounded-2xl border border-[#e2f0ea] bg-[#f8fdfb] px-5 py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-[#163c31]">{t.t("billingMatchesShipping")}</p>
                            <p className="mt-1 text-sm text-[#5f7f74]">
                              {selectedShipping ? formatAddressPreview(selectedShipping) : t.t("selectShippingFirst")}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#047857]">{t.t("default")}</div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-12 flex-1 rounded-2xl border-[#d5e2db] bg-[#fbfdfc] text-[#234739] hover:bg-[#edf4ef]"
                        onClick={() => setStep(2)}
                      >
                        {t.t("backToShipping")}
                      </Button>
                      <Button
                        type="button"
                        className="h-12 flex-1 rounded-2xl bg-[#1f5a45] text-[15px] font-semibold text-white hover:bg-[#184a39]"
                        disabled={!billingStepReady || addressesLoading}
                        onClick={() => setStep(4)}
                      >
                        {t.t("continueToPayment")}
                      </Button>
                    </div>
                  </div>
                ) : null}

                {step === 4 ? (
                  <div className="space-y-4 rounded-3xl border border-[#d9e5de] bg-white p-5 shadow-[0_6px_18px_rgba(28,67,52,0.06)] sm:p-6">
                    <CheckoutPaymentStep
                      paymentSelection={paymentSelection}
                      onPaymentSelectionChange={(next) => setPaymentSelection(next)}
                      savedCards={savedCards}
                      cardsLoading={paymentCardsLoading}
                      onRefreshCards={reloadCards}
                    />

                    <div className="flex gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-12 flex-1 rounded-2xl border-[#d5e2db] bg-[#fbfdfc] text-[#234739] hover:bg-[#edf4ef]"
                        onClick={() => setStep(3)}
                      >
                        {t.t("backToBilling")}
                      </Button>
                      <Button
                        type="button"
                        className="h-12 flex-1 rounded-2xl bg-[#1f5a45] text-[15px] font-semibold text-white hover:bg-[#184a39]"
                        disabled={!paymentStepReady}
                        onClick={() => setStep(5)}
                      >
                        {t.t("continueToReview")}
                      </Button>
                    </div>
                  </div>
                ) : null}

                {step === 5 ? (
                  <div className="space-y-4 rounded-3xl border border-[#d9e5de] bg-white p-5 shadow-[0_6px_18px_rgba(28,67,52,0.06)] sm:p-6">
                    <div className="rounded-2xl border border-[#d9e5de] bg-[#f8fbf8] p-5">
                      <p className="text-sm font-semibold uppercase tracking-[0.08em] text-[#6a8a7f]">{t.t("review")}</p>
                      <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#163c31]">{t.t("confirmDetails")}</h2>
                      <p className="mt-2 text-sm text-[#5f7f74]">
                        {t.t("confirmDetailsDescription")}
                      </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-[#e2f0ea] bg-[#f8fdfb] p-5">
                        <p className="text-sm font-semibold text-[#163c31]">{t.t("shipping")}</p>
                        <p className="mt-2 text-sm font-medium text-[#163c31]">{contact.fullName || selectedShipping?.fullName || t.t("dash")}</p>
                        <p className="mt-1 text-sm text-[#5f7f74]">
                          {selectedShipping
                            ? `${selectedShipping.line1}${selectedShipping.line2 ? `, ${selectedShipping.line2}` : ""}, ${selectedShipping.city} ${selectedShipping.zip}, ${selectedShipping.country}`
                            : t.t("selectAddress")}
                        </p>
                        <p className="mt-2 text-sm text-[#5f7f74]">{contact.email}</p>
                        <p className="mt-1 text-sm text-[#5f7f74]">{contact.phone}</p>
                      </div>

                      <div className="rounded-2xl border border-[#e2f0ea] bg-[#f8fdfb] p-5">
                        <p className="text-sm font-semibold text-[#163c31]">{t.t("billing")}</p>
                        {addressSelection.billingSameAsShipping ? (
                          <p className="mt-2 text-sm text-[#5f7f74]">
                            {t.t("sameAsShippingWithLabel", { label: selectedShipping?.label || t.t("dash") })}
                          </p>
                        ) : (
                          <p className="mt-2 text-sm text-[#5f7f74]">
                            {selectedBilling ? formatAddressPreview(selectedBilling) : t.t("selectBillingAddress")}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#e2f0ea] bg-[#f8fdfb] p-5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#163c31]">{t.t("payment")}</p>
                          {paymentSelection ? (
                            (() => {
                              const label = formatPaymentLabel(paymentSelection, savedCards);
                              const title = label.title === "cod"
                                ? t.t("paymentLabel.cod")
                                : label.title === "card_payment"
                                  ? t.t("paymentLabel.cardPayment")
                                  : label.title;
                              const subtitle = label.subtitle === "cod_subtitle"
                                ? t.t("paymentLabel.codSubtitle")
                                : label.subtitle === "selected_card_not_found"
                                  ? t.t("paymentLabel.selectedCardNotFound")
                                  : label.subtitle === "exp_date_missing"
                                    ? t.t("paymentLabel.expDateMissing")
                                    : label.subtitle;
                              return (
                                <>
                                  <p className="mt-1 text-sm font-medium text-[#163c31]">{title}</p>
                                  <p className="mt-1 text-sm text-[#5f7f74]">{subtitle}</p>
                                </>
                              );
                            })()
                          ) : (
                            <p className="mt-1 text-sm text-[#5f7f74]">{t.t("selectPaymentMethod")}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-2">
                          <ShieldCheck className="size-4 text-[#2d8b6e]" />
                          <span className="text-xs font-semibold text-[#2f6b59]">{t.t("encryptedPayments")}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </section>

              <div>
                <CheckoutOrderSummaryPanel
                  step={step}
                  cart={cart}
                  couponCode={couponCode}
                  couponLoading={couponLoading}
                  onCouponCodeChange={setCouponCodeLocal}
                  onApplyCoupon={applyCoupon}
                  placeOrderDisabled={!reviewStepReady || placeOrderBlockedByStock}
                  placeOrderDisabledReason={placeOrderBlockedByStock ? "Some items are out of stock. Update your cart before placing the order." : undefined}
                  placeOrderLoading={placeOrderLoading}
                  onPlaceOrder={onPlaceOrder}
                  cartItemsCount={itemsCount}
                  shippingAddress={selectedShipping}
                />
              </div>
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}
