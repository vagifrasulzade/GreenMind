"use client";

import { useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/forms/reset-password-form";
import { useScopedI18n } from "@/i18n/provider";

export default function ResetPasswordPage() {
  const t = useScopedI18n("auth");
  const params = useParams<{ locale: string }>();
  const searchParams = useSearchParams();

  const locale = params?.locale || "en";
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);

  return (
    <AuthShell
      variant="register"
      quote={t.t("resetQuote")}
      tagline={t.t("resetTagline")}
    >
      <AuthCard>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-6"
        >
          <AuthHeader title={t.t("resetTitle")} subtitle={t.t("resetSubtitle")} />
          {!token ? <p className="text-sm text-[#c24d4d] dark:text-[#f59a9a]">{t.t("invalidReset")}</p> : null}
          <ResetPasswordForm locale={locale} token={token} />
        </motion.div>
      </AuthCard>
    </AuthShell>
  );
}
