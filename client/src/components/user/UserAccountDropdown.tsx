"use client";

import Link from "next/link";
import { ChevronDown, Heart, LogOut, MapPin, Package, Settings, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user/UserAvatar";
import { shortFirstName } from "@/lib/initials";
import { cn } from "@/lib/utils";
import { useScopedI18n } from "@/i18n/provider";

type UserLike = {
  name: string;
  email: string;
  role?: "user" | "admin";
  avatarUrl?: string | null;
};

type UserAccountDropdownProps = {
  locale: string;
  user: UserLike;
  loading: boolean;
  onLogout: () => void | Promise<void>;
  className?: string;
};

export function UserAccountDropdown({ locale, user, loading, onLogout, className }: UserAccountDropdownProps) {
  const dashboardT = useScopedI18n("dashboard");
  const base = `/${locale}`;
  const p = `${base}/profile`;
  const itemClassName =
    "cursor-pointer rounded-xl px-3 py-2.5 text-[15px] font-medium text-[#21463a] hover:bg-[#f3fbf8] hover:text-[#163c31] focus:bg-[#f0faf6] focus:text-[#163c31] data-[highlighted]:bg-[#f0faf6] data-[highlighted]:text-[#163c31] dark:text-[#c7e3d8] dark:hover:bg-[#22362f] dark:hover:text-[#e6f5ef] dark:focus:bg-[#22362f] dark:focus:text-[#e6f5ef] dark:data-[highlighted]:bg-[#22362f] dark:data-[highlighted]:text-[#e6f5ef]";

  // Never leak admin identity in storefront account menu.
  const displayName = user.role === "admin" ? dashboardT.t("account") : user.name;
  const displayEmail = user.role === "admin" ? `${dashboardT.t("account")} profile` : user.email;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className={cn(
            "h-auto gap-2 rounded-full border border-[#e4f0ec] bg-white px-2 py-1.5 pr-2.5 shadow-sm transition-all",
            "hover:border-[#c5e8dc] hover:bg-[#f4fbf8] hover:shadow-md",
            "data-[state=open]:border-[#b8e0d4] data-[state=open]:shadow-md",
            "dark:border-[#365248] dark:bg-[#162521] dark:hover:bg-[#21342e]",
            className
          )}
          aria-label="Account menu"
        >
          <UserAvatar name={displayName} imageUrl={user.avatarUrl} size="sm" className="size-8 ring-1" />
          <span className="hidden max-w-28 truncate text-left text-sm font-semibold text-[#163c31] dark:text-[#d7eee5] lg:inline">
            {shortFirstName(displayName)}
          </span>
          <ChevronDown className="hidden size-4 text-[#6b9084] dark:text-[#8ecfb6] lg:block" strokeWidth={2} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-56 rounded-2xl border border-[#e8f2ee] bg-white p-1.5 shadow-xl shadow-black/6 dark:border-[#2f4a40] dark:bg-[#12201c]"
      >
        <DropdownMenuLabel className="px-3 py-2 font-normal">
          <p className="truncate text-sm font-semibold text-[#163c31] dark:text-[#d9efe6]">{displayName}</p>
          <p className="truncate text-xs font-normal text-[#6b9084] dark:text-[#9ab9ad]">{displayEmail}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-[#e8f2ee] dark:bg-[#2d443c]" />

        <DropdownMenuItem asChild className={itemClassName}>
          <Link href={p} className="flex w-full cursor-pointer items-center gap-2 text-[#21463a]! no-underline dark:text-[#d9efe6]!">
            <UserRound className="size-4 shrink-0 text-[#2d6b58] dark:text-[#8dd4b9]" />
            {dashboardT.t("account")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClassName}>
          <Link href={`${p}/orders`} className="flex w-full cursor-pointer items-center gap-2 text-[#21463a]! no-underline dark:text-[#d9efe6]!">
            <Package className="size-4 shrink-0 text-[#2d6b58] dark:text-[#8dd4b9]" />
            {dashboardT.t("orders")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClassName}>
          <Link href={`${p}/wishlist`} className="flex w-full cursor-pointer items-center gap-2 text-[#21463a]! no-underline dark:text-[#d9efe6]!">
            <Heart className="size-4 shrink-0 text-[#2d6b58] dark:text-[#8dd4b9]" />
            {dashboardT.t("wishlist")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClassName}>
          <Link href={`${p}/settings`} className="flex w-full cursor-pointer items-center gap-2 text-[#21463a]! no-underline dark:text-[#d9efe6]!">
            <Settings className="size-4 shrink-0 text-[#2d6b58] dark:text-[#8dd4b9]" />
            {dashboardT.t("settings")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClassName}>
          <Link href={`${p}/addresses`} className="flex w-full cursor-pointer items-center gap-2 text-[#21463a]! no-underline dark:text-[#d9efe6]!">
            <MapPin className="size-4 shrink-0 text-[#2d6b58] dark:text-[#8dd4b9]" />
            {dashboardT.t("addresses")}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-[#e8f2ee] dark:bg-zinc-800" />
        <DropdownMenuItem
          variant="destructive"
          className="cursor-pointer rounded-xl px-3 py-2.5 text-[#c24d4d] focus:bg-[#fff5f5] focus:text-[#a33d3d] data-highlighted:bg-[#fff5f5] data-highlighted:text-[#a33d3d] dark:text-rose-300 dark:focus:bg-rose-950/30 dark:focus:text-rose-200 dark:data-highlighted:bg-rose-950/30 dark:data-highlighted:text-rose-200"
          disabled={loading}
          onSelect={(e) => {
            e.preventDefault();
            void onLogout();
          }}
        >
          <LogOut className="size-4" />
          {dashboardT.t("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
