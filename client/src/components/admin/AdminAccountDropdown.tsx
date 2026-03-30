"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, Boxes, LayoutDashboard, LogOut, Package, Settings, Users } from "lucide-react";

import { adminLogoutApi, adminMeApi, type AdminUser } from "@/features/admin/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useScopedI18n } from "@/i18n/provider";

type AdminAccountDropdownProps = {
  locale: string;
};

const itemClassName =
  "cursor-pointer rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 focus:bg-zinc-50 data-[highlighted]:bg-zinc-50";

export function AdminAccountDropdown({ locale }: AdminAccountDropdownProps) {
  const router = useRouter();
  const t = useScopedI18n("admin");
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const me = await adminMeApi();
        if (!cancelled) setAdmin(me.user);
      } catch {
        if (!cancelled) setAdmin(null);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const onLogout = async () => {
    try {
      await adminLogoutApi();
    } finally {
      router.replace(`/${locale}/admin/login`);
    }
  };

  const name = admin?.name || t.t("panel");
  const email = admin?.email || "admin@greenmind.com";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="inline-flex h-11 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-zinc-900 text-xs font-semibold text-white">
            {String(name || "A").charAt(0).toUpperCase()}
          </span>
          <span className="hidden max-w-24 truncate text-xs text-zinc-500 lg:block">{name}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-xl">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-semibold text-zinc-900">{name}</p>
          <p className="truncate text-xs text-zinc-500">{email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem className={itemClassName} onClick={() => router.push(`/${locale}/admin/dashboard`)}>
          <LayoutDashboard className="mr-2 h-4 w-4" />
          {t.t("dashboard")}
        </DropdownMenuItem>
        <DropdownMenuItem className={itemClassName} onClick={() => router.push(`/${locale}/admin/products`)}>
          <Boxes className="mr-2 h-4 w-4" />
          {t.t("products")}
        </DropdownMenuItem>
        <DropdownMenuItem className={itemClassName} onClick={() => router.push(`/${locale}/admin/orders`)}>
          <Package className="mr-2 h-4 w-4" />
          {t.t("orders")}
        </DropdownMenuItem>
        <DropdownMenuItem className={itemClassName} onClick={() => router.push(`/${locale}/admin/customers`)}>
          <Users className="mr-2 h-4 w-4" />
          {t.t("customers")}
        </DropdownMenuItem>
        <DropdownMenuItem className={itemClassName} onClick={() => router.push(`/${locale}/admin/settings`)}>
          <Settings className="mr-2 h-4 w-4" />
          {t.t("settings")}
        </DropdownMenuItem>
        <DropdownMenuItem className={itemClassName} onClick={() => router.push(`/${locale}/admin/analytics`)}>
          <BarChart3 className="mr-2 h-4 w-4" />
          {t.t("analytics")}
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 focus:bg-rose-50 data-highlighted:bg-rose-50" onClick={() => void onLogout()}>
          <LogOut className="mr-2 h-4 w-4" />
          {t.t("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
