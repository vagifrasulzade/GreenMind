"use client";

import { useParams } from "next/navigation";
import { motion } from "framer-motion";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";
import { useScopedI18n } from "@/i18n/provider";

export default function ForgotPasswordPage() {
  const t = useScopedI18n("auth");
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";

  return (
    <AuthShell
      variant="login"
      quote={t.t("forgotQuote")}
      tagline={t.t("forgotTagline")}
    >
      <AuthCard>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-6"
        >
          <AuthHeader title={t.t("forgotTitle")} subtitle={t.t("forgotSubtitle")} />
          <ForgotPasswordForm locale={locale} />
        </motion.div>
      </AuthCard>
    </AuthShell>
  );
}
