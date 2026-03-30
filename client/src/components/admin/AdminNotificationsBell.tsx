"use client";

import { type ComponentType, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Boxes,
  CheckCheck,
  CircleDot,
  Loader2,
  MessageSquareMore,
  PackageSearch,
  ShoppingCart,
  Trash2,
  Truck,
  UserPlus,
} from "lucide-react";

import {
  type AdminNotification,
  deleteAdminNotificationApi,
  getAdminNotificationsApi,
  markAdminNotificationReadApi,
  markAllAdminNotificationsReadApi,
} from "@/features/admin/api";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useScopedI18n } from "@/i18n/provider";

type AdminNotificationsBellProps = {
  locale: string;
};

const iconMap: Record<string, ComponentType<{ className?: string }>> = {
  order: ShoppingCart,
  stock: Boxes,
  user: UserPlus,
  review: MessageSquareMore,
  contact: MessageSquareMore,
  pending_action: PackageSearch,
  shipment: Truck,
  system: Bell,
  promo: Bell,
};

const formatTime = (value: string | undefined, nowLabel: string) => {
  if (!value) return nowLabel;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return nowLabel;

  const diffMs = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < hour) return `${Math.max(1, Math.floor(diffMs / minute))}m ago`;
  if (diffMs < day) return `${Math.max(1, Math.floor(diffMs / hour))}h ago`;
  if (diffMs < day * 7) return `${Math.max(1, Math.floor(diffMs / day))}d ago`;

  return date.toLocaleDateString();
};

const toRoute = (locale: string, item: AdminNotification) => {
  if (item.targetPath && item.targetPath.startsWith("/")) {
    return `/${locale}${item.targetPath}`;
  }

  if (item.relatedEntityType === "order" && item.relatedEntityId) {
    return `/${locale}/admin/orders/${item.relatedEntityId}`;
  }

  if (item.relatedEntityType === "review") return `/${locale}/admin/reviews`;
  if (item.relatedEntityType === "contact") return `/${locale}/admin/contact`;
  if (item.relatedEntityType === "product" || item.relatedEntityType === "inventory") return `/${locale}/admin/inventory`;
  if (item.relatedEntityType === "user") return `/${locale}/admin/customers`;
  if (item.relatedEntityType === "shipment") return `/${locale}/admin/orders`;

  return `/${locale}/admin/notifications`;
};

export function AdminNotificationsBell({ locale }: AdminNotificationsBellProps) {
  const t = useScopedI18n("notifications");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await getAdminNotificationsApi({ limit: 25 });
      setItems(data.items || []);
      setUnreadCount(Number(data.unreadCount || 0));
    } catch (e) {
      setError(e instanceof Error ? e.message : t.t("failedLoad"));
      setItems([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => {
      void refresh();
    }, 30000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  useEffect(() => {
    if (open) {
      void refresh();
    }
  }, [open, refresh]);

  const hasUnread = unreadCount > 0;

  const visibleItems = useMemo(() => items.slice(0, 8), [items]);

  const onMarkRead = useCallback(
    async (id: string) => {
      await markAdminNotificationReadApi(id);
      setItems((prev) => prev.map((item) => (item._id === id ? { ...item, read: true, isRead: true } : item)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    },
    []
  );

  const onMarkAll = useCallback(async () => {
    await markAllAdminNotificationsReadApi();
    setItems((prev) => prev.map((item) => ({ ...item, read: true, isRead: true })));
    setUnreadCount(0);
  }, []);

  const onDelete = useCallback(async (id: string) => {
    const target = items.find((item) => item._id === id);
    await deleteAdminNotificationApi(id);
    setItems((prev) => prev.filter((item) => item._id !== id));
    if (target && !(target.isRead ?? target.read ?? false)) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  }, [items]);

  const onOpenNotification = useCallback(
    async (item: AdminNotification) => {
      const isUnread = !(item.isRead ?? item.read ?? false);
      if (isUnread) {
        await onMarkRead(item._id);
      }
      router.push(toRoute(locale, item));
      setOpen(false);
    },
    [locale, onMarkRead, router]
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative h-11 w-11 rounded-xl border-zinc-200 bg-zinc-50 hover:bg-white dark:bg-zinc-800 dark:hover:bg-zinc-700"
          aria-label={hasUnread ? `${t.t("title")}, ${t.t("unread", { count: unreadCount })}` : t.t("title")}
        >
          <Bell className="h-4 w-4 dark:text-zinc-100" />
          {hasUnread ? (
            <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-semibold text-white ring-2 ring-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" sideOffset={10} className="w-[min(100vw-1.5rem,26rem)] rounded-2xl border-zinc-200 p-0">
        <div className="border-b border-zinc-100 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-zinc-900">{t.t("title")}</p>
              <p className="text-xs text-zinc-500">{t.t("unread", { count: unreadCount })}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-8 rounded-lg text-xs" onClick={() => void refresh()}>
                {t.t("refresh")}
              </Button>
              <Button variant="ghost" size="sm" className="h-8 rounded-lg text-xs" onClick={() => void onMarkAll()} disabled={!hasUnread}>
                <CheckCheck className="mr-1 h-3.5 w-3.5" />
                {t.t("readAll")}
              </Button>
            </div>
          </div>
        </div>

        <div className="max-h-105 overflow-y-auto p-2">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.t("loading")}
            </div>
          ) : null}

          {!loading && error ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

          {!loading && !error && visibleItems.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-500">{t.t("empty")}</p>
          ) : null}

          {!loading && !error
            ? visibleItems.map((item) => {
                const Icon = iconMap[item.type] || Bell;
                const unread = !(item.isRead ?? item.read ?? false);

                return (
                  <div
                    key={item._id}
                    className={`group mb-2 rounded-xl border p-3 transition ${unread ? "border-emerald-200 bg-emerald-50/40" : "border-zinc-100 bg-white"}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`mt-0.5 grid h-8 w-8 place-items-center rounded-lg ${unread ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-600"}`}>
                        <Icon className="h-4 w-4" />
                      </span>

                      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => void onOpenNotification(item)}>
                        <p className="line-clamp-1 text-sm font-semibold text-zinc-900">{item.title}</p>
                        <p className="line-clamp-2 text-xs text-zinc-600">{item.message}</p>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
                          <span>{formatTime(item.createdAt, t.t("now"))}</span>
                          {unread ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700">
                              <CircleDot className="h-3 w-3" />
                              {t.t("unreadLabel")}
                            </span>
                          ) : (
                            <span>{t.t("readLabel")}</span>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center gap-1 opacity-100 md:opacity-0 md:transition md:group-hover:opacity-100">
                        {unread ? (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => void onMarkRead(item._id)} aria-label={t.t("markRead")}>
                            <CheckCheck className="h-3.5 w-3.5" />
                          </Button>
                        ) : null}
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-rose-600" onClick={() => void onDelete(item._id)} aria-label={t.t("delete")}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            : null}
        </div>

        <div className="border-t border-zinc-100 p-2">
          <Button variant="ghost" className="w-full rounded-xl" onClick={() => router.push(`/${locale}/admin/notifications`)}>
            {t.t("viewAll")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
