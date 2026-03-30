"use client";

import { useEffect } from "react";
import { AccountSectionHeader } from "@/components/account/account-section-header";
import { NotificationList } from "@/components/sections/notification-list";
import { useNotificationStore } from "@/store/notification.store";
import { useScopedI18n } from "@/i18n/provider";

export default function ProfileNotificationsPage() {
  const t = useScopedI18n("dashboard");
  const { items, fetchAll, markRead, markAllRead, remove } = useNotificationStore();

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  return (
    <div className="space-y-8">
      <AccountSectionHeader title={t.t("notifications")} description={t.t("notificationsPageDescription")} />
      <NotificationList
        items={items}
        onMarkRead={(id) => void markRead(id)}
        onRemove={(id) => void remove(id)}
        onMarkAllRead={() => void markAllRead()}
      />
    </div>
  );
}
