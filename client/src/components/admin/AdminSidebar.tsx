"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import {
  BarChart3,
  Boxes,
  ChevronRight,
  Gauge,
  LayoutDashboard,
  PackageSearch,
  Package,
  MessageSquare,
  Mail,
  NotebookPen,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { adminNavItems } from "@/components/admin/admin-data";
import { useScopedI18n } from "@/i18n/provider";

type AdminSidebarProps = {
  locale: string;
  onNavigate?: () => void;
};

const iconMapByHref: Record<string, ComponentType<{ className?: string }>> = {
  "/admin": LayoutDashboard,
  "/admin/products": PackageSearch,
  "/admin/orders": ShoppingCart,
  "/admin/customers": Users,
  "/admin/inventory": Package,
  "/admin/contact": Mail,
  "/admin/blog": NotebookPen,
  "/admin/categories": Boxes,
  "/admin/reviews": MessageSquare,
  "/admin/settings": Settings,
  "/admin/analytics": BarChart3,
};

const labelKeyByHref: Record<string, string> = {
  "/admin": "overview",
  "/admin/products": "products",
  "/admin/orders": "orders",
  "/admin/customers": "customers",
  "/admin/inventory": "inventory",
  "/admin/contact": "contact",
  "/admin/blog": "blog",
  "/admin/categories": "categories",
  "/admin/reviews": "reviews",
  "/admin/settings": "settings",
  "/admin/analytics": "analytics",
};

export function AdminSidebar({ locale, onNavigate }: AdminSidebarProps) {
  const pathname = usePathname();
  const t = useScopedI18n("admin");

  return (
    <aside className="flex h-full min-h-[calc(100vh-2rem)] w-full flex-col rounded-[1.4rem] border border-(--gm-border-soft) bg-white p-4 shadow-(--gm-shadow-md)">
      <div className="mb-7 rounded-2xl border border-emerald-100/80 bg-linear-to-b from-white to-emerald-50/40 px-3 py-3.5">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-linear-to-br from-emerald-500 to-emerald-700 text-white shadow-[0_8px_20px_rgba(5,150,105,0.35)]">
            <Gauge className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-700">{t.t("brand")}</p>
            <h2 className="text-[1.02rem] font-semibold tracking-[-0.02em] text-zinc-900">{t.t("system")}</h2>
          </div>
        </div>
      </div>

      <nav className="space-y-1.5">
        {adminNavItems.map((item) => {
          const href = `/${locale}${item.href}`;
          const Icon = iconMapByHref[item.href] ?? LayoutDashboard;
          const labelKey = labelKeyByHref[item.href] ?? "overview";
          const isActive = pathname === href || (item.href !== "/admin" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={item.title}
              href={href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-linear-to-r from-emerald-50 to-emerald-100/60 text-emerald-800 ring-1 ring-emerald-200/80 shadow-[0_2px_8px_rgba(16,24,40,0.05)] dark:text-emerald-100"
                  : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-100 dark:hover:text-white"
              )}
            >
              <span className={cn("grid h-8 w-8 place-items-center rounded-lg border", isActive ? "border-emerald-200 bg-white/80 dark:border-emerald-400/40 dark:bg-emerald-500/20" : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800")}>
                <Icon className={cn("h-4 w-4", isActive ? "text-emerald-600 dark:text-emerald-100" : "text-zinc-500 group-hover:text-zinc-700 dark:text-zinc-100 dark:group-hover:text-white")} />
              </span>
              <span className="flex-1">{item.short ? t.t("messages") : t.t(labelKey)}</span>
              <ChevronRight className={cn("h-4 w-4 transition", isActive ? "text-emerald-500 dark:text-emerald-200" : "text-zinc-300 group-hover:text-zinc-500 dark:text-zinc-100 dark:group-hover:text-white")} />
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
