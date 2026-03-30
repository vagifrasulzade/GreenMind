"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Bell, Heart, LogOut, MapPin, Package, Settings, Shield } from "lucide-react";
import { toast } from "sonner";
import Container from "@/components/layout/Container";
import { useAuthStore } from "@/store/auth.store";
import { useNotificationStore } from "@/store/notification.store";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ProfileSummaryCard } from "@/components/dashboard/ProfileSummaryCard";
import { QuickActionCard } from "@/components/dashboard/QuickActionCard";
import { AccountStatsGrid } from "@/components/dashboard/AccountStatsGrid";
import { RecentOrdersSection } from "@/components/dashboard/RecentOrdersSection";
import { RecentNotificationsSection } from "@/components/dashboard/RecentNotificationsSection";
import {
  mockRecentOrders,
  mockAccountStats,
  mockNotifications,
} from "@/lib/dashboard-mock";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DashboardPageContent() {
  const router = useRouter();
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const base = `/${locale}`;

  const { user, me, logout, loading } = useAuthStore();
  const { items, fetchAll } = useNotificationStore();
  const [notifMock, setNotifMock] = useState(false);

  useEffect(() => {
    void me();
  }, [me]);

  useEffect(() => {
    void fetchAll().catch(() => setNotifMock(true));
  }, [fetchAll]);

  const notificationPreview = useMemo(() => {
    if (notifMock) {
      return mockNotifications.map((n) => ({
        _id: n._id,
        title: n.title,
        message: n.message,
        read: n.read,
        createdAt: n.createdAt,
      }));
    }
    return items.map((n) => ({
      _id: n._id,
      title: n.title,
      message: n.message,
      read: n.read,
      createdAt: n.createdAt,
    }));
  }, [notifMock, items]);

  const unreadCount = notificationPreview.filter((n) => !n.read).length;

  const handleLogout = useCallback(async () => {
    await logout();
    toast.success("Signed out successfully");
    router.push(`${base}/login`);
  }, [logout, router, base]);

  if (loading && !user) {
    return (
      <Container>
        <div className="py-16 text-center text-sm text-[#56756c]">Loading your dashboard…</div>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container>
        <div className="py-12">
          <div className="rounded-2xl border border-[#d6e8e3] bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-[#163c31]">Sign in to continue</h2>
            <p className="mt-2 text-sm text-[#56756c]">Access your orders, wishlist, and account tools.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild className="rounded-xl bg-[#163c31] hover:bg-[#0f3027]">
                <Link href={`${base}/login`}>Login</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl border-[#d6e8e3]">
                <Link href={`${base}/register`}>Register</Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    );
  }

  const quickActions = [
    {
      href: `${base}/orders`,
      title: "My orders",
      description: "Track shipments and order history.",
      icon: Package,
    },
    {
      href: `${base}/wishlist`,
      title: "Wishlist",
      description: "Products you love, saved for later.",
      icon: Heart,
    },
    {
      href: `${base}/notifications`,
      title: "Notifications",
      description: "Delivery updates and member alerts.",
      icon: Bell,
    },
    {
      href: `${base}/profile#account-settings`,
      title: "Settings",
      description: "Profile, preferences, and email.",
      icon: Settings,
    },
    {
      href: `${base}/profile#account-settings`,
      title: "Addresses",
      description: "Shipping and billing addresses.",
      icon: MapPin,
    },
    {
      href: `${base}/profile#account-settings`,
      title: "Security",
      description: "Password and sign-in safety.",
      icon: Shield,
    },
  ];

  return (
    <Container>
      <div className="space-y-8 py-10 sm:py-12">
        <DashboardHeader userName={user.name} />

        <ProfileSummaryCard
          locale={locale}
          name={user.name}
          email={user.email}
          role={user.role === "admin" ? "Admin" : "Member"}
          avatarUrl={user.avatarUrl}
        />

        <section aria-labelledby="quick-actions-heading">
          <h2 id="quick-actions-heading" className="sr-only">
            Quick actions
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
          totalOrders={mockAccountStats.totalOrders}
          activeOrders={mockAccountStats.activeOrders}
          savedItems={mockAccountStats.savedItems}
          notifications={unreadCount}
        />

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <RecentOrdersSection locale={locale} orders={mockRecentOrders} />
          </div>
          <div className="lg:col-span-2">
            <RecentNotificationsSection locale={locale} items={notificationPreview} />
          </div>
        </div>

        <section id="account-settings" className="scroll-mt-28">
          <Card className="rounded-2xl border-[#e0efe9] bg-[#fafdfc] shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-[#163c31]">Account &amp; session</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-md text-sm text-[#56756c]">
                Manage how you sign in, where we ship, and how we reach you. Logout ends your session on this
                device.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" className="rounded-xl border-[#d6e8e3] bg-white">
                  <Link href={`${base}/notifications`}>Notification settings</Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-xl border-[#e8d6d6] text-[#8b3a3a] hover:bg-[#fff8f8]"
                  disabled={loading}
                  onClick={() => void handleLogout()}
                >
                  <LogOut className="size-4" />
                  Log out
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </Container>
  );
}
