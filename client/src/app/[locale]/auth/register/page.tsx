"use client";

import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthHeader } from "@/components/auth/auth-header";
import { RegisterForm } from "@/components/forms/register-form";
import { useScopedI18n } from "@/i18n/provider";

export default function RegisterPage() {
  const t = useScopedI18n("auth");
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";

  return (
    <AuthShell
      variant="register"
      verticalAlign="center"
      quote={t.t("registerQuote")}
      tagline={t.t("registerTagline")}
    >
      <AuthCard className="p-5 sm:p-6 lg:p-7">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5"
        >
          <AuthHeader
            compact
            title={t.t("registerTitle")}
            subtitle={t.t("registerSubtitle")}
          />
          <RegisterForm locale={locale} />
        </motion.div>
      </AuthCard>
    </AuthShell>
  );
}
