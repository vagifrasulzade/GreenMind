"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Pencil } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { useScopedI18n } from "@/i18n/provider";

type ProfileSummaryCardProps = {
  locale: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string | null;
  joinedLabel?: string;
};

export function ProfileSummaryCard({
  locale,
  name,
  email,
  role,
  avatarUrl,
  joinedLabel,
}: ProfileSummaryCardProps) {
  const t = useScopedI18n("dashboardHome");
  const base = `/${locale}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="rounded-2xl border-[#e0efe9] bg-white shadow-md shadow-black/4">
        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            <UserAvatar name={name} imageUrl={avatarUrl} size="lg" className="size-16 text-lg sm:size-20" />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold text-[#163c31] sm:text-xl">{name}</h2>
                <Badge
                  variant="secondary"
                  className="rounded-full border-0 bg-[#e8f5f0] text-[11px] font-semibold text-[#21463a]"
                >
                  {role}
                </Badge>
              </div>
              <p className="truncate text-sm text-[#56756c]">{email}</p>
              {joinedLabel ? (
                <p className="text-xs text-[#8aa99e]">{t.t("profile.memberSince", { date: joinedLabel })}</p>
              ) : (
                <p className="text-xs text-[#8aa99e]">{t.t("profile.accountLabel")}</p>
              )}
            </div>
          </div>
          <Button
            asChild
            variant="outline"
            className="shrink-0 rounded-xl border-[#d6e8e3] bg-white text-[#163c31] hover:bg-[#f4fbf8]"
          >
            <Link href={`${base}/profile/edit`}>
              <Pencil className="size-4" />
              {t.t("profile.editProfile")}
            </Link>
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
