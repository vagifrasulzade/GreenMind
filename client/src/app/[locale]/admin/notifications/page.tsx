"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, Boxes, MessageSquareMore, PackageSearch, ShoppingCart, Trash2, Truck, UserPlus } from "lucide-react";

import {
  type AdminNotification,
  deleteAdminNotificationApi,
  getAdminNotificationsApi,
  markAdminNotificationReadApi,
  markAllAdminNotificationsReadApi,
} from "@/features/admin/api";
import { Button } from "@/components/ui/button";
import { useScopedI18n } from "@/i18n/provider";

const filterChips = ["all", "unread", "orders", "stock", "users", "reviews", "contact", "shipment", "system"] as const;

const iconMap = {
  order: ShoppingCart,
  stock: Boxes,
  user: UserPlus,
  system: Bell,
  review: MessageSquareMore,
  contact: MessageSquareMore,
  pending_action: PackageSearch,
  shipment: Truck,
  promo: Bell,
};

export default function AdminNotificationsPage() {
  const t = useScopedI18n("admin");
  const [items, setItems] = useState<Array<{ id: string; title: string; detail: string; at: string; type: "order" | "stock" | "user" | "review" | "system" | "contact" | "pending_action" | "shipment" | "promo"; unread?: boolean }>>([]);
  const [activeFilter, setActiveFilter] = useState<(typeof filterChips)[number]>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const notifications = await getAdminNotificationsApi({ limit: 60 });
      if (Array.isArray(notifications.items)) {
        setItems(
          notifications.items.map((item: AdminNotification) => ({
            id: item._id,
            title: item.title,
            detail: item.message,
            at: item.createdAt ? new Date(item.createdAt).toLocaleString(t.locale) : t.t("shared.now"),
            type: item.type,
            unread: !(item.isRead ?? item.read ?? false),
          }))
        );
      } else {
        setItems([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t.t("notificationsPage.errors.load"));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "unread") return Boolean(item.unread);
      if (activeFilter === "orders") return item.type === "order";
      if (activeFilter === "stock") return item.type === "stock";
      if (activeFilter === "users") return item.type === "user";
      if (activeFilter === "reviews") return item.type === "review";
      if (activeFilter === "contact") return item.type === "contact";
      if (activeFilter === "shipment") return item.type === "shipment" || item.type === "pending_action";
      if (activeFilter === "system") return item.type === "system";
      return true;
    });
  }, [activeFilter, items]);

  const markRead = async (id: string) => {
    try {
      await markAdminNotificationReadApi(id);
      await load();
    } catch {
      // no-op in fallback mode
    }
  };

  const markAll = async () => {
    try {
      await markAllAdminNotificationsReadApi();
      await load();
    } catch {
      // no-op in fallback mode
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteAdminNotificationApi(id);
      await load();
    } catch {
      // no-op in fallback mode
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-zinc-900">{t.t("notificationsPage.title")}</h2>
        <p className="text-sm text-zinc-500">{t.t("notificationsPage.subtitle")}</p>

        <div className="mt-4">
          <Button variant="outline" className="rounded-xl border-zinc-200" onClick={() => void markAll()}>
            {t.t("notificationsPage.markAllRead")}
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {filterChips.map((chip, index) => (
            <Button
              key={chip}
              variant="outline"
              onClick={() => setActiveFilter(chip)}
              className={`rounded-xl border-zinc-200 ${activeFilter === chip || (index === 0 && activeFilter === "all") ? "bg-emerald-50 text-emerald-700" : "text-zinc-700"}`}
            >
              {t.t(`notificationsPage.filters.${chip}`)}
            </Button>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        {error ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
        {loading ? <p className="py-6 text-center text-sm text-zinc-500">{t.t("notificationsPage.loading")}</p> : null}
        {!loading && filtered.length === 0 ? <p className="py-6 text-center text-sm text-zinc-500">{t.t("notificationsPage.empty")}</p> : null}
        {!loading && filtered.map((item) => {
          const Icon = iconMap[item.type] || Bell;
          return (
            <article key={item.id} className="flex items-start gap-3 rounded-xl border border-zinc-100 p-4">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-zinc-900">{item.title}</p>
                  {item.unread ? <span className="h-2 w-2 rounded-full bg-emerald-500" /> : null}
                </div>
                <p className="text-sm text-zinc-500">{item.detail}</p>
              </div>
              <p className="text-xs text-zinc-400">{item.at}</p>
                <div className="flex items-center gap-2">
                  {item.unread ? (
                    <Button variant="ghost" size="sm" className="text-xs" onClick={() => void markRead(item.id)}>
                      {t.t("notificationsPage.markRead")}
                    </Button>
                  ) : null}
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600" onClick={() => void remove(item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
