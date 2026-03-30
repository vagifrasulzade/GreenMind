"use client";

import { useParams, useRouter } from "next/navigation";
import { Menu, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminNotificationsBell } from "@/components/admin/AdminNotificationsBell";
import { AdminAccountDropdown } from "@/components/admin/AdminAccountDropdown";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useScopedI18n } from "@/i18n/provider";

type AdminTopbarProps = {
  titleKey: string;
  onMenuClick: () => void;
};

export function AdminTopbar({ titleKey, onMenuClick }: AdminTopbarProps) {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const router = useRouter();
  const adminT = useScopedI18n("admin");

  return (
    <header className="sticky top-0 z-30 mb-7 rounded-[1.2rem] border border-(--gm-border-soft) bg-white/95 p-4 shadow-(--gm-shadow-sm) backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="rounded-xl border-zinc-200 md:hidden" onClick={onMenuClick}>
            <Menu className="h-5 w-5 dark:text-zinc-100" />
          </Button>
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-400">{adminT.t("panel")}</p>
            <h1 className="text-[1.35rem] font-semibold tracking-[-0.02em] text-zinc-900">{adminT.t(titleKey)}</h1>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2.5 sm:gap-3">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          <div className="relative hidden w-full max-w-sm md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-200" />
            <Input placeholder={adminT.t("searchPlaceholder")} className="gm-input h-11 pl-9 text-sm" />
          </div>
          <Button className="gm-btn-primary h-11 rounded-xl px-4 text-sm font-semibold" onClick={() => router.push(`/${locale}/admin/products`)}>
            <Plus className="mr-2 h-4 w-4" />
            {adminT.t("manageProducts")}
          </Button>
          <AdminNotificationsBell locale={locale} />
          <AdminAccountDropdown locale={locale} />
        </div>
      </div>
    </header>
  );
}
