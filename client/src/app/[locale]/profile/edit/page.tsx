"use client";

import { AccountSectionHeader } from "@/components/account/account-section-header";
import { ProfileForm } from "@/components/forms/profile-form";
import { Card, CardContent } from "@/components/ui/card";
import { useScopedI18n } from "@/i18n/provider";

export default function ProfileEditPage() {
  const t = useScopedI18n("dashboard");
  return (
    <div className="space-y-8">
      <AccountSectionHeader
        title={t.t("editProfile")}
        description={t.t("editProfileDescription")}
      />
      <Card className="rounded-2xl border-[#e0efe9] bg-white shadow-sm">
        <CardContent className="p-6 sm:p-8">
          <ProfileForm />
        </CardContent>
      </Card>
    </div>
  );
}
