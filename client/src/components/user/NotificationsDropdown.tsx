"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export type NotificationListItem = {
  _id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

type NotificationsDropdownProps = {
  locale: string;
  items: NotificationListItem[];
  onMarkRead?: (id: string) => void;
};

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  } catch {
    return "";
  }
}

export function NotificationsDropdown({ locale, items, onMarkRead }: NotificationsDropdownProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-0.5">
        <p className="text-sm font-semibold text-[#163c31] dark:text-[#d9efe6]">Notifications</p>
        <Link
          href={`/${locale}/profile/notifications`}
          className="text-xs font-medium text-[#2d6b58] underline-offset-4 hover:underline dark:text-[#8dd4b9]"
        >
          View all
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[#d6e8e3] bg-[#f9fdfb] py-8 text-center dark:border-[#2f4a40] dark:bg-[#182c26]">
          <Bell className="size-8 text-[#a8c9be] dark:text-[#85c6ad]" strokeWidth={1.5} />
          <p className="text-sm text-[#56756c] dark:text-[#aecbc0]">You&apos;re all caught up.</p>
        </div>
      ) : (
        <ScrollArea className="h-[min(320px,50vh)] pr-2">
          <ul className="flex flex-col gap-1.5">
            {items.map((n) => (
              <li key={n._id}>
                <button
                  type="button"
                  className={cn(
                    "w-full rounded-xl border border-transparent px-3 py-2.5 text-left text-sm transition-colors",
                    "hover:border-[#d6e8e3] hover:bg-[#f4fbf8]",
                    "dark:hover:border-[#355046] dark:hover:bg-[#1d312b]",
                    !n.read && "bg-[#f0faf6] dark:bg-emerald-900/20"
                  )}
                  onClick={() => {
                    if (!n.read) onMarkRead?.(n._id);
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium text-[#163c31] dark:text-[#d9efe6]">{n.title}</span>
                    <span className="shrink-0 text-[10px] text-[#8aa99e] dark:text-[#8faea3]">{formatTime(n.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#56756c] dark:text-[#aecbc0]">{n.message}</p>
                  {!n.read ? (
                    <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-[#2d6b58] dark:bg-[#8ed2bb]" aria-hidden />
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </ScrollArea>
      )}
    </div>
  );
}
