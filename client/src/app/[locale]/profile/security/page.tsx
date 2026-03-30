"use client";

import { AccountSectionHeader } from "@/components/account/account-section-header";
import { SecurityForm } from "@/components/forms/security-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { useScopedI18n } from "@/i18n/provider";

export default function ProfileSecurityPage() {
  const t = useScopedI18n("dashboard");
  return (
    <div className="space-y-8">
      <AccountSectionHeader
        title={t.t("security")}
        description="Change your password and review how we protect your account."
      />

      <Card className="rounded-2xl border-[#e0efe9] bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[#163c31]">{t.t("changePassword")}</CardTitle>
        </CardHeader>
        <CardContent>
          <SecurityForm />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#e8f2ee] bg-[#fafdfc] shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-[#163c31]">
            <Shield className="size-5 text-[#2d6b58]" />
            {t.t("twoFactorAuth")}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[#56756c]">
          SMS or authenticator app verification will be available soon. For now, use a strong unique password.
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#e0efe9] bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[#163c31]">{t.t("recentActivity")}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[#56756c]">
          Successful sign-ins and security events will appear here as we expand activity logging.
        </CardContent>
      </Card>
    </div>
  );
}
