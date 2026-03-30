"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import { ArrowLeft, Menu } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { UserNav } from "@/components/user/UserNav";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { useAuthStore } from "@/store/auth.store";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useScopedI18n } from "@/i18n/provider";

type AccountLayoutProps = {
  locale: string;
  children: React.ReactNode;
};

export function AccountLayout({ locale, children }: AccountLayoutProps) {
  const dashboardT = useScopedI18n("dashboard");
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const base = `/${locale}`;
  const { user, me, logout, loading } = useAuthStore();

  const effectiveUser = user
    ? { name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl }
    : session?.user?.email
      ? {
          name: session.user.name ?? "User",
          email: session.user.email,
          role: "user" as const,
          avatarUrl: session.user.image ?? null,
        }
      : null;

  useEffect(() => {
    void me();
  }, [me]);

  const handleLogout = async () => {
    await Promise.allSettled([logout(), signOut({ redirect: false })]);
    toast.success(dashboardT.t("signedOut"));
    router.push(`${base}/login`);
  };

  return (
    <div className="min-h-screen bg-[#fafdfb] dark:bg-zinc-950">
      <header className="sticky top-0 z-50 border-b border-[#e8f2ee] bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <Link
              href={base}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[#e4f0ec] bg-white text-[#163c31] shadow-sm transition-all hover:border-[#c5e8dc] hover:bg-[#f4fbf8] hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              aria-label={dashboardT.t("backHome")}
            >
              <ArrowLeft className="size-4.5" strokeWidth={1.9} />
            </Link>
            <Link href={base} className="truncate text-base font-extrabold tracking-[0.16em] text-[#163c31] dark:text-zinc-100 sm:text-lg">
              GREENMIND
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden sm:inline-flex" />

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  className="rounded-full border-[#e4f0ec] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 lg:hidden"
                  aria-label={dashboardT.t("openMenu")}
                >
                  <Menu className="size-4.5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[min(100vw-2rem,20rem)] border-[#e8f2ee] p-4 dark:border-zinc-800 dark:bg-zinc-900">
                <SheetHeader>
                  <SheetTitle className="text-left text-[#163c31] dark:text-zinc-100">{dashboardT.t("account")}</SheetTitle>
                </SheetHeader>
                <div className="mt-4">
                  <AccountSidebar locale={locale} className="border-0 shadow-none" />
                </div>
              </SheetContent>
            </Sheet>

            {effectiveUser ? (
              <UserNav
                locale={locale}
                user={effectiveUser}
                loading={loading || sessionStatus === "loading"}
                onLogout={handleLogout}
              />
            ) : null}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-14 pt-6 sm:px-6 lg:flex-row lg:gap-8 lg:px-8">
        <aside className="hidden lg:block">
          <AccountSidebar locale={locale} />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
