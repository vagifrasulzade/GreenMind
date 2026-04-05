"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import Container from "@/components/layout/Container";
import { useCartStore } from "@/store/cart.store";
import { CartItemCard } from "@/components/cart/cart-item-card";
import { EmptyCartState } from "@/components/cart/empty-cart-state";
import { CartSummaryCard } from "@/components/cart/cart-summary-card";
import { getCartApi, getGuestCartItemsForSync, removeCartItemApi, setCouponApi, syncGuestCartToServerWithFallback, updateCartItemApi } from "@/features/cart/api";
import type { CartApiItem, CartPayload, CartSummary } from "@/features/cart/types";
import { dispatchCartUpdated } from "@/lib/cart-events";
import { useAuthStore } from "@/store/auth.store";
import type { CartItemIdentity } from "@/store/cart.store";
import { localizedPath } from "@/lib/routes";
import { useScopedI18n } from "@/i18n/provider";

const GREEN_COUPON = "GREEN10";

const EMPTY_SUMMARY: CartSummary = {
  subtotal: 0,
  shipping: 0,
  discount: 0,
  total: 0,
};

const getIdentityKey = (productId: string, identity?: CartItemIdentity) => {
  const variantId = String(identity?.variantId || "").trim();
  const sku = String(identity?.sku || "").trim().toLowerCase();
  const size = String(identity?.size || "").trim().toLowerCase();
  return `${productId}::${variantId}::${sku}::${size}`;
};

function calculateSummary(items: CartApiItem[], coupon: string): CartSummary {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = subtotal > 200 || subtotal === 0 ? 0 : 16;
  const discount = coupon === GREEN_COUPON ? subtotal * 0.1 : 0;
  return { subtotal, shipping, discount, total: subtotal + shipping - discount };
}

export default function CartPage() {
  const routeParams = useParams<{ locale: string }>();
  const locale = routeParams?.locale || "en";
  const t = useScopedI18n("cart");
  const user = useAuthStore((s) => s.user);
  const userId = user?.id || "";
  const storeItems = useCartStore((s) => s.items);
  const storeCoupon = useCartStore((s) => s.coupon);
  const setStoreCoupon = useCartStore((s) => s.setCoupon);
  const updateStoreQty = useCartStore((s) => s.updateQty);
  const removeStoreItem = useCartStore((s) => s.removeItem);
  const replaceFromServer = useCartStore((s) => s.replaceFromServer);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [serverCart, setServerCart] = useState<CartPayload | null>(null);
  const [serverMode, setServerMode] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [pendingItemId, setPendingItemId] = useState<string | null>(null);
  const hasSyncedGuestCartRef = useRef(false);
  const tRef = useRef(t);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const guestItems = useMemo<CartApiItem[]>(
    () =>
      storeItems.map((item) => ({
        id: item.productId,
        productId: item.productId,
        variantId: item.variantId,
        title: item.name,
        slug: item.slug,
        category: "Indoor plant",
        size: item.size || "",
        sku: item.sku || "",
        price: item.price,
        stock: item.stock,
        quantity: item.quantity,
        image: item.image,
        lineTotal: item.price * item.quantity,
      })),
    [storeItems]
  );

  const guestSummary = useMemo(() => calculateSummary(guestItems, storeCoupon), [guestItems, storeCoupon]);

  const activeItems = serverMode ? serverCart?.items || [] : guestItems;
  const activeSummary = serverMode ? serverCart?.summary || EMPTY_SUMMARY : guestSummary;
  const itemCount = activeItems.reduce((acc, item) => acc + item.quantity, 0);
  const hasItems = activeItems.length > 0;
  const hasUnavailableItems = activeItems.some((item) => {
    if (typeof item.stock !== "number") return false;
    const available = Math.max(0, Number(item.stock || 0));
    return available === 0 || Number(item.quantity || 0) > available;
  });
  const checkoutPath = localizedPath(locale, "checkout");
  const checkoutHref = user
    ? checkoutPath
    : `${localizedPath(locale, "auth", "login")}?next=${encodeURIComponent(checkoutPath)}`;

  const loadCart = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const guestSnapshot = getGuestCartItemsForSync();
      const shouldMergeGuestCart = Boolean(userId) && !hasSyncedGuestCartRef.current && guestSnapshot.length > 0;

      if (shouldMergeGuestCart) {
        try {
          const mergedCart = await syncGuestCartToServerWithFallback(guestSnapshot);
          useCartStore.getState().clear();
          setServerMode(true);
          setServerCart(mergedCart);
          setCouponCode(mergedCart.coupon || "");
          replaceFromServer(mergedCart);
          hasSyncedGuestCartRef.current = true;
          dispatchCartUpdated();
          return;
        } catch {
          toast.error(tRef.current.t("syncGuestCartFailed"));
        }
      }

      const cart = await getCartApi();

      setServerMode(true);
      setServerCart(cart);
      setCouponCode(cart.coupon || "");
      replaceFromServer(cart);
      hasSyncedGuestCartRef.current = true;
      dispatchCartUpdated();
    } catch (err) {
      if (isAxiosError(err) && [401, 403].includes(err.response?.status || 0)) {
        setServerMode(false);
        setServerCart(null);
      } else {
        setServerMode(false);
        setServerCart(null);
        setError(tRef.current.t("serverCartLoadError"));
      }
    } finally {
      setLoading(false);
    }
  }, [replaceFromServer, userId]);

  useEffect(() => {
    hasSyncedGuestCartRef.current = false;
  }, [userId]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  useEffect(() => {
    if (serverMode) {
      setCouponCode(serverCart?.coupon || "");
      return;
    }
    setCouponCode(storeCoupon);
  }, [serverCart?.coupon, serverMode, storeCoupon]);

  const handleQuantityChange = async (productId: string, quantity: number, identity?: CartItemIdentity) => {
    if (quantity < 1) return;

    if (!serverMode) {
      updateStoreQty(productId, quantity, identity);
      return;
    }

    setPendingItemId(getIdentityKey(productId, identity));
    try {
      const nextCart = await updateCartItemApi(productId, quantity, identity);
      setServerCart(nextCart);
      setCouponCode(nextCart.coupon || "");
      replaceFromServer(nextCart);
      dispatchCartUpdated();
    } catch {
      toast.error(t.t("updateQuantityFailed"));
    } finally {
      setPendingItemId(null);
    }
  };

  const handleRemoveItem = async (productId: string, identity?: CartItemIdentity) => {
    if (!serverMode) {
      removeStoreItem(productId, identity);
      toast.success(t.t("itemRemoved"));
      return;
    }

    setPendingItemId(getIdentityKey(productId, identity));
    try {
      const nextCart = await removeCartItemApi(productId, identity);
      setServerCart(nextCart);
      setCouponCode(nextCart.coupon || "");
      replaceFromServer(nextCart);
      dispatchCartUpdated();
      toast.success(t.t("itemRemoved"));
    } catch {
      toast.error(t.t("removeItemFailed"));
    } finally {
      setPendingItemId(null);
    }
  };

  const handleApplyCoupon = async () => {
    const normalized = couponCode.trim().toUpperCase();

    if (!serverMode) {
      if (normalized && normalized !== GREEN_COUPON) {
        toast.error(t.t("invalidCoupon"));
        return;
      }

      setStoreCoupon(normalized);
      toast.success(normalized ? t.t("couponApplied") : t.t("couponRemoved"));
      return;
    }

    setCouponLoading(true);
    try {
      const nextCart = await setCouponApi(normalized);
      setServerCart(nextCart);
      setCouponCode(nextCart.coupon || "");
      replaceFromServer(nextCart);
      dispatchCartUpdated();
      toast.success(normalized ? t.t("couponApplied") : t.t("couponRemoved"));
    } catch (err) {
      const message = isAxiosError(err) ? err.response?.data?.message : t.t("applyCouponFailed");
      toast.error(message || t.t("applyCouponFailed"));
    } finally {
      setCouponLoading(false);
    }
  };

  return (
    <main className="bg-[#f7fbf9]">
      <Container>
        <div className="py-8 sm:py-10 lg:py-12">
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <h1 className="text-4xl font-extrabold tracking-tight text-[#163c31]">{t.t("title")}</h1>
            <p className="mt-2 text-sm text-[#5f7f74] sm:text-base">{t.t("subtitle")}</p>
            <p className="mt-3 text-sm font-medium text-[#2f6b59]">{t.t("itemsInCart", { count: itemCount })}</p>
          </motion.section>

          {error ? (
            <div className="mt-5 rounded-2xl border border-[#ead7d7] bg-white px-4 py-3 text-sm text-[#9c4343]">{error}</div>
          ) : null}

          <div className="mt-6">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((idx) => (
                  <div key={`cart-loading-${idx}`} className="h-36 animate-pulse rounded-2xl border border-[#e2f0ea] bg-white" />
                ))}
              </div>
            ) : !hasItems ? (
              <div className="mx-auto max-w-3xl">
                <EmptyCartState locale={locale} />
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
                <section className="space-y-3">
                  {activeItems.map((item) => {
                    const identity = { variantId: item.variantId, size: item.size, sku: item.sku };
                    return (
                      <CartItemCard
                        key={getIdentityKey(item.productId, identity)}
                        locale={locale}
                        item={item}
                        pending={pendingItemId === getIdentityKey(item.productId, identity)}
                        onQuantityChange={handleQuantityChange}
                        onRemove={handleRemoveItem}
                      />
                    );
                  })}
                </section>

                <CartSummaryCard
                  locale={locale}
                  itemCount={itemCount}
                  summary={activeSummary}
                  couponCode={couponCode}
                  checkoutHref={checkoutHref}
                  couponLoading={couponLoading}
                  checkoutDisabled={!hasItems || loading || hasUnavailableItems}
                  checkoutDisabledReason={hasUnavailableItems ? "Some items are out of stock. Update your cart to continue." : undefined}
                  onCouponCodeChange={setCouponCode}
                  onApplyCoupon={handleApplyCoupon}
                />
              </div>
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
