"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Bell, CreditCard, Heart, LogOut, MapPin, Package, Settings, Shield } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import { useScopedI18n } from "@/i18n/provider";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ProfileSummaryCard } from "@/components/dashboard/ProfileSummaryCard";
import { QuickActionCard } from "@/components/dashboard/QuickActionCard";
import { AccountStatsGrid } from "@/components/dashboard/AccountStatsGrid";
import { RecentOrdersSection } from "@/components/dashboard/RecentOrdersSection";
import { RecentNotificationsSection } from "@/components/dashboard/RecentNotificationsSection";
import {
  getDashboardSummary,
  getRecentNotifications,
  getRecentOrders,
  type DashboardRecentNotification,
  type DashboardRecentOrder,
  type DashboardSummary,
} from "@/features/dashboard/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AccountDashboard() {
  const router = useRouter();
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const base = `/${locale}`;
  const p = `${base}/profile`;
  const { data: session, status: sessionStatus } = useSession();

  const { user, me, logout, loading } = useAuthStore();
  const t = useScopedI18n("dashboardHome");
  const [summary, setSummary] = useState<DashboardSummary>({
    totalOrders: 0,
    activeOrders: 0,
    savedItems: 0,
    notifications: 0,
  });
  const [recentOrders, setRecentOrders] = useState<DashboardRecentOrder[]>([]);
  const [recentNotifications, setRecentNotifications] = useState<DashboardRecentNotification[]>([]);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const effectiveUser = useMemo(() => {
    if (user) return user;
    if (!session?.user?.email) return null;
    return {
      id: (session.user as { id?: string }).id ?? session.user.email,
      name: session.user.name ?? t.t("userFallbackName"),
      email: session.user.email,
      role: "user" as const,
      avatarUrl: session.user.image ?? null,
    };
  }, [user, session, t]);

  useEffect(() => {
    void me();
  }, [me]);

  useEffect(() => {
    if (!effectiveUser) return;
    let cancelled = false;

    const load = async () => {
      setDashboardLoading(true);
      setDashboardError(null);
      try {
        const [summaryData, ordersData, notificationsData] = await Promise.all([
          getDashboardSummary(),
          getRecentOrders(),
          getRecentNotifications(),
        ]);

        if (cancelled) return;
        setSummary(summaryData);
        setRecentOrders(ordersData);
        setRecentNotifications(notificationsData);
      } catch (e) {
        if (cancelled) return;
        const message = e instanceof Error ? e.message : t.t("errors.couldNotLoadDashboard");
        setDashboardError(message);
        setSummary({ totalOrders: 0, activeOrders: 0, savedItems: 0, notifications: 0 });
        setRecentOrders([]);
        setRecentNotifications([]);
      } finally {
        if (!cancelled) setDashboardLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [effectiveUser, t]);

  const notificationPreview = useMemo(
    () =>
      recentNotifications.map((n) => ({
        _id: n._id,
        title: n.title,
        message: n.message,
        read: n.read,
        createdAt: n.createdAt,
      })),
    [recentNotifications]
  );

  const handleLogout = async () => {
    await Promise.allSettled([logout(), signOut({ redirect: false })]);
    toast.success(t.t("signedOut"));
    router.push(`${base}/login`);
  };

  if ((loading || sessionStatus === "loading") && !effectiveUser) {
    return <div className="py-16 text-center text-sm text-[#56756c] dark:text-zinc-300">{t.t("loading")}</div>;
  }

  if (!effectiveUser) {
    return null;
  }

  const quickActions = [
    { href: `${p}/orders`, title: t.t("quickActions.ordersTitle"), description: t.t("quickActions.ordersDescription"), icon: Package },
    { href: `${p}/wishlist`, title: t.t("quickActions.wishlistTitle"), description: t.t("quickActions.wishlistDescription"), icon: Heart },
    {
      href: `${p}/notifications`,
      title: t.t("quickActions.notificationsTitle"),
      description: t.t("quickActions.notificationsDescription"),
      icon: Bell,
    },
    { href: `${p}/settings`, title: t.t("quickActions.settingsTitle"), description: t.t("quickActions.settingsDescription"), icon: Settings },
    { href: `${p}/addresses`, title: t.t("quickActions.addressesTitle"), description: t.t("quickActions.addressesDescription"), icon: MapPin },
    { href: `${p}/payment`, title: t.t("quickActions.paymentTitle"), description: t.t("quickActions.paymentDescription"), icon: CreditCard },
    { href: `${p}/security`, title: t.t("quickActions.securityTitle"), description: t.t("quickActions.securityDescription"), icon: Shield },
  ];

  return (
    <div className="space-y-8">
      <DashboardHeader userName={effectiveUser.name} />

      <ProfileSummaryCard
        locale={locale}
        name={effectiveUser.name}
        email={effectiveUser.email}
        role={effectiveUser.role === "admin" ? t.t("roleAdmin") : t.t("roleMember")}
        avatarUrl={effectiveUser.avatarUrl}
      />

      <section aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="sr-only">
          {t.t("quickActions.heading")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((a, index) => (
            <QuickActionCard
              key={a.title}
              href={a.href}
              title={a.title}
              description={a.description}
              icon={a.icon}
              index={index}
            />
          ))}
        </div>
      </section>

      <AccountStatsGrid
        totalOrders={summary.totalOrders}
        activeOrders={summary.activeOrders}
        savedItems={summary.savedItems}
        notifications={summary.notifications}
        loading={dashboardLoading}
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <RecentOrdersSection locale={locale} orders={recentOrders} loading={dashboardLoading} error={dashboardError} />
        </div>
        <div className="lg:col-span-2">
          <RecentNotificationsSection
            locale={locale}
            items={notificationPreview}
            loading={dashboardLoading}
            error={dashboardError}
          />
        </div>
      </div>

      <section id="account-settings" className="scroll-mt-28">
        <Card className="rounded-2xl border-[#e0efe9] bg-[#fafdfc] shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[#163c31] dark:text-zinc-100">{t.t("accountSessionTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-sm text-[#56756c] dark:text-zinc-300">
              {t.t("accountSessionText")}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" className="rounded-xl border-[#d6e8e3] bg-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800">
                <Link href={`${p}/notifications`}>{t.t("notificationSettings")}</Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-xl border-[#e8d6d6] text-[#8b3a3a] hover:bg-[#fff8f8] dark:border-rose-900/40 dark:text-rose-300 dark:hover:bg-rose-950/30"
                disabled={loading}
                onClick={() => void handleLogout()}
              >
                <LogOut className="size-4" />
                {t.t("logout")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
