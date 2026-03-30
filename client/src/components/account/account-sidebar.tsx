"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CreditCard,
  Heart,
  Home,
  MapPin,
  Package,
  Pencil,
  Settings,
  Shield,
} from "lucide-react";
import { useScopedI18n } from "@/i18n/provider";
import { cn } from "@/lib/utils";

const items = (base: string) =>
  [
    { href: `${base}/profile`, key: "account", icon: Home, end: true as boolean },
    { href: `${base}/profile/edit`, key: "editProfile", icon: Pencil, end: false },
    { href: `${base}/profile/orders`, key: "orders", icon: Package, end: false },
    { href: `${base}/profile/wishlist`, key: "wishlist", icon: Heart, end: false },
    { href: `${base}/profile/notifications`, key: "notifications", icon: Bell, end: false },
    { href: `${base}/profile/settings`, key: "settings", icon: Settings, end: false },
    { href: `${base}/profile/addresses`, key: "addresses", icon: MapPin, end: false },
    { href: `${base}/profile/payment`, key: "payment", icon: CreditCard, end: false },
    { href: `${base}/profile/security`, key: "security", icon: Shield, end: false },
  ] as const;

export function AccountSidebar({ locale, className }: { locale: string; className?: string }) {
  const pathname = usePathname();
  const t = useScopedI18n("dashboard");
  const base = `/${locale}`;
  const nav = items(base);

  return (
    <nav
      className={cn(
        "w-full shrink-0 rounded-2xl border border-[#e8f2ee] bg-white p-2 shadow-sm dark:border-[#2f4a40] dark:bg-[#11201b]/95 dark:shadow-[0_14px_32px_rgba(0,0,0,0.26)] lg:w-56 xl:w-60",
        className
      )}
      aria-label="Account"
    >
      <ul className="flex flex-col gap-0.5">
        {nav.map(({ href, key, icon: Icon, end }) => {
          const active = end
            ? pathname === href || pathname === `${href}/`
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#e8f5f0] text-[#356b5a] dark:bg-emerald-900/35 dark:text-[#d5eee4]"
                    : "text-[#5c7568] hover:bg-[#f4fbf8] hover:text-[#356b5a] dark:text-[#abc8bc] dark:hover:bg-[#1d312b] dark:hover:text-[#d6eee4]"
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    active ? "text-[#1e6b52] dark:text-[#95d9bf]" : "text-[#4a8069] dark:text-[#88c9b0]"
                  )}
                  strokeWidth={2}
                  aria-hidden
                />
                {t.t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
