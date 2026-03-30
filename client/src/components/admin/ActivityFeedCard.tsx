import { Bell, Boxes, MessageSquareMore, ShoppingCart, UserPlus } from "lucide-react";

import type { ActivityItem } from "@/components/admin/admin-data";
import { useScopedI18n } from "@/i18n/provider";

type ActivityFeedCardProps = {
  items: ActivityItem[];
};

const icons = {
  order: ShoppingCart,
  stock: Boxes,
  user: UserPlus,
  system: Bell,
  review: MessageSquareMore,
};

export function ActivityFeedCard({ items }: ActivityFeedCardProps) {
  const t = useScopedI18n("admin");
  return (
    <section className="flex h-full min-h-85 flex-col rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{t.t("recentActivity")}</h3>
        <span className="rounded-lg bg-zinc-50 px-2.5 py-1 text-xs text-zinc-500">{t.t("liveUpdates")}</span>
      </div>
      <div className="space-y-2.5">
        {items.map((item) => {
          const Icon = icons[item.type] ?? Bell;
          return (
            <article
              key={item.id}
              className="grid min-h-21 grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-zinc-100 px-3 py-2.5 transition hover:bg-zinc-50/80"
            >
              <span className="mt-0.5 grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold leading-5 text-zinc-900">{item.title}</p>
                  {item.unread ? <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" /> : null}
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs leading-[1.1rem] text-zinc-500">{item.detail}</p>
                <p className="mt-1 text-[11px] text-zinc-400">{item.at}</p>
              </div>
            </article>
          );
        })}
        {items.length === 0 ? (
          <p className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-4 text-sm text-zinc-500">{t.t("noRecentActivity")}</p>
        ) : null}
      </div>
    </section>
  );
}
