"use client";

import { useEffect } from "react";
import Container from "@/components/layout/Container";
import { useNotificationStore } from "@/store/notification.store";
import { useScopedI18n } from "@/i18n/provider";

export default function NotificationsPage() {
  const notificationsT = useScopedI18n("notifications");
  const pageT = useScopedI18n("notificationsPage");
  const { items, fetchAll, markRead } = useNotificationStore();
  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <Container>
      <div className="py-10">
        <h1 className="text-3xl font-bold">{notificationsT.t("title")}</h1>
        <div className="mt-4 space-y-3">
          {items.length === 0 ? <p className="text-sm text-gray-600">{pageT.t("empty")}</p> : null}
          {items.map((n) => (
            <div key={n._id} className="rounded bg-white p-4">
              <p className="font-medium">{n.title}</p>
              <p className="text-sm text-gray-600">{n.message}</p>
              {!n.read && (
                <button onClick={() => markRead(n._id)} className="mt-2 text-sm text-green-600">
                  {pageT.t("markAsRead")}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}
