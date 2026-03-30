"use client";

import { Suspense, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthHeader } from "@/components/auth/auth-header";
import { LoginForm } from "@/components/forms/login-form";
import { useAuthStore } from "@/store/auth.store";
import { useScopedI18n } from "@/i18n/provider";

export default function LoginPage() {
  const t = useScopedI18n("auth");
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status: sessionStatus } = useSession();
  const { user, me, loading } = useAuthStore();

  useEffect(() => {
    void me();
  }, [me]);

  useEffect(() => {
    const isAuthenticated = Boolean(user || session?.user?.email);
    if (!isAuthenticated || loading || sessionStatus === "loading") return;
    const next = searchParams.get("next");
    const safeNext = next && next.startsWith(`/${locale}/`) ? next : null;
    router.replace(safeNext ?? `/${locale}/profile`);
  }, [user, session, loading, sessionStatus, searchParams, locale, router]);

  return (
    <AuthShell
      variant="login"
      verticalAlign="center"
      quote={t.t("loginQuote")}
      tagline={t.t("loginTagline")}
    >
      <AuthCard>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          <AuthHeader
            title={t.t("loginTitle")}
            subtitle={t.t("loginSubtitle")}
          />
          <Suspense fallback={null}>
            <LoginForm locale={locale} />
          </Suspense>
        </motion.div>
      </AuthCard>
    </AuthShell>
  );
}
