import { User } from "lucide-react";

import { StatusBadge } from "@/components/admin/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { UserRow } from "@/components/admin/admin-data";
import { getAvatarGradientClass, getInitials } from "@/lib/initials";
import { useScopedI18n } from "@/i18n/provider";

type RecentUsersCardProps = {
  users: UserRow[];
};

export function RecentUsersCard({ users }: RecentUsersCardProps) {
  const t = useScopedI18n("admin");
  return (
    <section className="flex h-full min-h-85 flex-col rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{t.t("recentUsers")}</h3>
        <span className="rounded-lg bg-zinc-50 px-2.5 py-1 text-xs text-zinc-500">{t.t("newestFirst")}</span>
      </div>
      <div className="space-y-2.5">
        {users.slice(0, 4).map((user) => (
          <article
            key={user.id}
            className="grid min-h-16.5 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-zinc-100 px-3 py-2.5 transition hover:bg-zinc-50/80"
          >
            <Avatar className="h-10 w-10 rounded-xl ring-1 ring-zinc-200/80">
              {user.avatar ? <AvatarImage src={user.avatar} alt={user.name} className="rounded-xl object-cover" /> : null}
              <AvatarFallback className={`rounded-xl font-semibold text-white ${getAvatarGradientClass(user.name)}`}>
                {user.name.trim() ? getInitials(user.name) : <User className="h-4 w-4" />}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-5 text-zinc-900">{user.name}</p>
              <p className="truncate text-xs leading-4 text-zinc-500">{user.email}</p>
            </div>
            <StatusBadge status={user.status} />
          </article>
        ))}
        {users.length === 0 ? (
          <p className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-4 text-sm text-zinc-500">{t.t("noRecentUsers")}</p>
        ) : null}
      </div>
    </section>
  );
}
