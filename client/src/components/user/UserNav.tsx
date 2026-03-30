"use client";

import { NotificationsButton } from "@/components/user/NotificationsButton";
import { UserAccountDropdown } from "@/components/user/UserAccountDropdown";

type UserNavProps = {
  locale: string;
  user: { name: string; email: string; role?: "user" | "admin"; avatarUrl?: string | null };
  loading: boolean;
  onLogout: () => void | Promise<void>;
};

export function UserNav({ locale, user, loading, onLogout }: UserNavProps) {
  return (
    <div className="flex items-center gap-2 sm:gap-2.5">
      <NotificationsButton locale={locale} />
      <UserAccountDropdown locale={locale} user={user} loading={loading} onLogout={onLogout} />
    </div>
  );
}
