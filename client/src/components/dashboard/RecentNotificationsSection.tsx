"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { NotificationListItem } from "@/components/user/NotificationsDropdown";
import { useScopedI18n } from "@/i18n/provider";

type RecentNotificationsSectionProps = {
  locale: string;
  items: NotificationListItem[];
  loading?: boolean;
  error?: string | null;
};

export function RecentNotificationsSection({
  locale,
  items,
  loading = false,
  error = null,
}: RecentNotificationsSectionProps) {
  const base = `/${locale}`;
  const preview = items.slice(0, 4);
  const t = useScopedI18n("dashboardHome");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.14 }}
    >
      <Card className="rounded-2xl border-[#e0efe9] bg-white shadow-md shadow-black/4">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-[#163c31]">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#f0faf6]">
              <Bell className="size-4 text-[#2d6b58]" strokeWidth={1.8} />
            </span>
            {t.t("notifications.title")}
          </CardTitle>
          <Button variant="ghost" size="sm" className="h-8 rounded-lg text-[#2d6b58]" asChild>
            <Link href={`${base}/profile/notifications`}>{t.t("notifications.openInbox")}</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2 pb-4">
          {loading ? (
            <p className="py-6 text-center text-sm text-[#6b9084]">{t.t("notifications.loading")}</p>
          ) : error ? (
            <p className="py-6 text-center text-sm text-[#8b3a3a]">{t.t("notifications.error")}</p>
          ) : preview.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#6b9084]">{t.t("notifications.empty")}</p>
          ) : (
            <ul className="space-y-2">
              {preview.map((n) => (
                <li
                  key={n._id}
                  className="flex gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-colors hover:border-[#e8f2ee] hover:bg-[#fafdfc]"
                >
                  {!n.read ? (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#2d6b58]" aria-hidden />
                  ) : (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#d6e8e3]" aria-hidden />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[#163c31]">{n.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#56756c]">{n.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
