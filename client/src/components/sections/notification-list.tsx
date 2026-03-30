"use client";

import { formatDistanceToNow } from "date-fns";
import { Bell, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useScopedI18n } from "@/i18n/provider";

export type NotificationRow = {
  _id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  type?: string;
};

type NotificationListProps = {
  items: NotificationRow[];
  onMarkRead: (id: string) => void;
  onRemove?: (id: string) => void;
  onMarkAllRead?: () => void;
};

export function NotificationList({ items, onMarkRead, onRemove, onMarkAllRead }: NotificationListProps) {
  const t = useScopedI18n("dashboard");
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6e8e3] bg-[#f9fdfb] px-6 py-16 text-center">
        <Bell className="mb-3 size-12 text-[#a8c9be]" strokeWidth={1.5} />
        <p className="font-medium text-[#163c31]">{t.t("notificationList.emptyTitle")}</p>
        <p className="mt-1 text-sm text-[#56756c]">{t.t("notificationList.emptySubtitle")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {onMarkAllRead ? (
        <div className="flex justify-end">
          <Button type="button" variant="outline" size="sm" className="rounded-xl border-[#d6e8e3]" onClick={onMarkAllRead}>
            {t.t("notificationList.markAllRead")}
          </Button>
        </div>
      ) : null}
      <ul className="space-y-2">
        {items.map((n) => (
          <li
            key={n._id}
            className={cn(
              "flex gap-3 rounded-2xl border px-4 py-3 transition-colors",
              n.read ? "border-[#eef5f2] bg-white" : "border-[#d6e8e3] bg-[#f4fbf8]"
            )}
          >
            <button
              type="button"
              className="min-w-0 flex-1 text-left"
              onClick={() => {
                if (!n.read) onMarkRead(n._id);
              }}
            >
              <p className="font-medium text-[#163c31]">{n.title}</p>
              <p className="mt-0.5 text-sm text-[#56756c]">{n.message}</p>
              <p className="mt-2 text-[11px] text-[#8aa99e]">
                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
              </p>
            </button>
            {onRemove ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="shrink-0 text-[#8aa99e] hover:text-[#c24d4d]"
                aria-label={t.t("notificationList.delete")}
                onClick={() => onRemove(n._id)}
              >
                <Trash2 className="size-4" />
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
