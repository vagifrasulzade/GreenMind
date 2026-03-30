"use client";

import { AccountSectionHeader } from "@/components/account/account-section-header";
import { SettingsForm } from "@/components/forms/settings-form";
import { DeleteAccountDialog } from "@/components/forms/delete-account-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import { useScopedI18n } from "@/i18n/provider";

export default function ProfileSettingsPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const t = useScopedI18n("dashboard");
  const router = useRouter();
  const { logout, loading } = useAuthStore();

  return (
    <div className="space-y-8">
      <AccountSectionHeader title={t.t("settings")} description={t.t("settingsPageDescription")} />

      <Card className="rounded-2xl border-[#e0efe9] bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[#163c31] dark:text-zinc-100">{t.t("preferencesTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <SettingsForm />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#e0efe9] bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[#163c31] dark:text-zinc-100">{t.t("accountActionsTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-sm text-[#56756c] dark:text-zinc-300">{t.t("accountActionsDescription")}</p>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl border-[#d6e8e3] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            disabled={loading}
            onClick={async () => {
              await logout();
              toast.success(t.t("signedOut"));
              router.push(`/${locale}/login`);
            }}
          >
            {t.t("logout")}
          </Button>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#fde8e8] bg-[#fffafa] shadow-sm dark:border-rose-900/35 dark:bg-rose-950/20">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[#8b3a3a] dark:text-rose-300">{t.t("dangerZoneTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-[#56756c] dark:text-zinc-300">{t.t("dangerZoneDescription")}</p>
          <DeleteAccountDialog locale={locale} />
        </CardContent>
      </Card>
    </div>
  );
}
