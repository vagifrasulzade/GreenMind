"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { NotificationsDropdown } from "@/components/user/NotificationsDropdown";
import { useNotificationStore } from "@/store/notification.store";
import { mockNotifications } from "@/lib/dashboard-mock";
import { cn } from "@/lib/utils";

type NotificationsButtonProps = {
  locale: string;
  className?: string;
};

export function NotificationsButton({ locale, className }: NotificationsButtonProps) {
  const { items, fetchAll, markRead } = useNotificationStore();
  const [useMock, setUseMock] = useState(false);
  const [open, setOpen] = useState(false);
  const [mockReadIds, setMockReadIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    void fetchAll().catch(() => setUseMock(true));
  }, [fetchAll]);

  const displayItems = useMemo(() => {
    if (useMock) {
      return mockNotifications.map((n) => ({
        ...n,
        read: n.read || mockReadIds.has(n._id),
      }));
    }
    return items;
  }, [useMock, items, mockReadIds]);

  const handleMarkRead = useCallback(
    (id: string) => {
      if (useMock) {
        setMockReadIds((prev) => new Set(prev).add(id));
        return;
      }
      void markRead(id);
    },
    [useMock, markRead]
  );

  const unread = displayItems.filter((n) => !n.read).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={cn(
            "relative rounded-full border border-[#e4f0ec] bg-white text-[#163c31] shadow-sm transition-all",
            "hover:border-[#c5e8dc] hover:bg-[#f4fbf8] hover:shadow-md",
            "dark:border-[#365248] dark:bg-[#162521] dark:text-[#bfe3d5] dark:hover:bg-[#21342e]",
            className
          )}
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="size-4.5 text-[#2d6b58] dark:text-[#8ed2bb]" strokeWidth={1.8} />
          {unread > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c45c5c] px-1 text-[10px] font-bold text-white ring-2 ring-white">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[min(100vw-2rem,22rem)] rounded-2xl border border-[#e8f2ee] bg-white p-4 shadow-xl shadow-black/6 dark:border-[#2f4a40] dark:bg-[#12201c]"
      >
        <NotificationsDropdown locale={locale} items={displayItems} onMarkRead={handleMarkRead} />
      </PopoverContent>
    </Popover>
  );
}
