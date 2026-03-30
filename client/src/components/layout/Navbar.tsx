"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Check, Coins, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";
import { UserNav } from "@/components/user/UserNav";
import { getCartApi } from "@/features/cart/api";
import { CART_UPDATED_EVENT } from "@/lib/cart-events";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useScopedI18n } from "@/i18n/provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrency } from "@/hooks/useCurrency";
import { SUPPORTED_CURRENCIES, type CurrencyCode } from "@/lib/currency";

const links = [
  { href: "/", key: "home" },
  { href: "/products", key: "products" },
  // { href: "/about", label: "About" },
  { href: "/contact", key: "contact" },
];

export default function Navbar({ locale = "en" }: { locale?: string }) {
  const navT = useScopedI18n("navbar");
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const totalQtyGuest = useCartStore((s) => s.items.reduce((a, i) => a + i.quantity, 0));
  const { user, me, logout, loading } = useAuthStore();
  const { selectedCurrency, setSelectedCurrency } = useCurrency();
  /** Server cart total when logged in (updated on cart/checkout events). */
  const [serverQty, setServerQty] = useState<number | null>(null);

  const refetchServerCartQty = useCallback(async () => {
    if (!user) {
      setServerQty(null);
      return;
    }
    try {
      const cart = await getCartApi();
      const sum = cart.items.reduce((acc, item) => acc + item.quantity, 0);
      setServerQty(sum);
    } catch {
      setServerQty(null);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setServerQty(null);
      return;
    }
    const onUpdate = () => void refetchServerCartQty();
    window.addEventListener(CART_UPDATED_EVENT, onUpdate);
    if (pathname.includes("/cart") || pathname.includes("/checkout")) {
      void refetchServerCartQty();
    }
    return () => window.removeEventListener(CART_UPDATED_EVENT, onUpdate);
  }, [user, pathname, refetchServerCartQty]);

  const displayQty = useMemo(() => {
    if (!user) return totalQtyGuest;
    // For authenticated users prefer server truth to avoid stale badge.
    if (serverQty !== null) return serverQty;
    return totalQtyGuest;
  }, [user, serverQty, totalQtyGuest]);

  const sessionUser = useMemo(() => {
    if (!session?.user?.email) return null;
    return {
      name: session.user.name ?? "User",
      email: session.user.email,
      role: "user" as const,
      avatarUrl: session.user.image ?? null,
    };
  }, [session]);

  const effectiveUser = user
    ? { name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl }
    : sessionUser;

  const badgeLabel = displayQty > 99 ? "99+" : String(displayQty);

  useEffect(() => {
    void me();
  }, [me]);

  const handleLogout = async () => {
    await Promise.allSettled([
      logout(),
      signOut({ redirect: false }),
    ]);
    toast.success(navT.t("signedOut"));
    router.push(`/${locale}/login`);
  };

  const handleCurrencyChange = async (currency: CurrencyCode) => {
    await setSelectedCurrency(currency);
    toast.success(navT.t("currencyChanged", { currency }));
  };

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 py-5 sm:px-6 lg:px-8">
        <div className="justify-self-start">
          <Link href={`/${locale}`} className="gm-dark-heading text-lg font-extrabold tracking-[0.16em] text-[#163c31] sm:text-xl dark:text-[#d9efe6]">
            GREENMIND
          </Link>
        </div>

        <nav className="hidden items-center justify-center gap-4 md:flex lg:gap-6 xl:gap-8">
          {links.map((l) => {
            const target = `/${locale}${l.href === "/" ? "" : l.href}`;
            const active = pathname === target || pathname.startsWith(`${target}/`);
            return (
              <Link
                key={l.href}
                href={target}
                className={
                  active
                    ? "gm-dark-link text-xs font-semibold text-[#163c31] dark:text-[#c6e8db] lg:text-sm"
                    : "gm-dark-text-secondary text-xs font-semibold text-gray-500 transition-colors hover:text-[#163c31] dark:text-[#9fbeB2] dark:hover:text-[#d2eee4] lg:text-sm"
                }
              >
                {navT.t(l.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-self-end gap-2 sm:gap-3">
          <LanguageSwitcher className="hidden sm:inline-flex" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-2.5 py-2 text-[#163c31] transition-colors hover:bg-[#DCEFEA] dark:border-[#365248] dark:bg-[#162521] dark:text-[#bfe3d5] dark:hover:bg-[#21342e] sm:px-3"
                aria-label={navT.t("currencySelector")}
              >
                <Coins className="text-[#2d6b58] dark:text-[#8ed2bb]" size={16} strokeWidth={1.9} />
                <span className="text-[11px] font-semibold tracking-wide sm:text-xs">{selectedCurrency}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-xl dark:border-[#355046] dark:bg-[#15231f] dark:text-[#d6ece4]">
              <DropdownMenuLabel className="dark:text-[#a4c4b8]">{navT.t("currency")}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {SUPPORTED_CURRENCIES.map((currency) => (
                <DropdownMenuItem
                  key={currency}
                  className="flex cursor-pointer items-center justify-between dark:text-[#c9e4da] dark:data-highlighted:bg-[#22362f] dark:data-highlighted:text-[#e5f5ef]"
                  onClick={() => void handleCurrencyChange(currency)}
                >
                  <span>{currency}</span>
                  {selectedCurrency === currency ? <Check className="h-4 w-4 text-emerald-600 dark:text-[#8ed2bb]" /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            href={`/${locale}/cart`}
            className="relative rounded-full border border-black/10 p-2.5 text-[#163c31] transition-colors hover:bg-[#DCEFEA] dark:border-[#365248] dark:bg-[#162521] dark:text-[#bfe3d5] dark:hover:bg-[#21342e]"
            aria-label={navT.t("cartAria")}
          >
            <ShoppingCart className="text-[#2d6b58] dark:text-[#8ed2bb]" size={18} strokeWidth={1.9} />
            {displayQty > 0 ? (
              <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-black px-1.5 py-0.5 text-center text-[10px] font-semibold leading-none tracking-tight text-white tabular-nums sm:min-w-6 sm:px-2 sm:text-[11px]">
                {badgeLabel}
              </span>
            ) : null}
          </Link>

          {effectiveUser ? (
            <UserNav
              locale={locale}
              user={effectiveUser}
              loading={loading || sessionStatus === "loading"}
              onLogout={handleLogout}
            />
          ) : (
            <>
              <Link
                href={`/${locale}/login`}
                className="rounded-full border border-[#d6e8e3] px-3 py-2 text-xs font-semibold text-[#21463a] transition-colors hover:bg-[#f7fcfa] dark:border-[#38554a] dark:bg-[#162521] dark:text-[#bfe3d5] dark:hover:bg-[#21342e] sm:text-sm"
              >
                {navT.t("login")}
              </Link>
              <Link
                href={`/${locale}/register`}
                className="rounded-full bg-[#163c31] px-3 py-2 text-xs font-semibold text-white! transition-colors hover:bg-[#0f3027] hover:text-white! dark:bg-emerald-600 dark:text-white! dark:hover:bg-emerald-500 sm:text-sm"
              >
                {navT.t("register")}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
