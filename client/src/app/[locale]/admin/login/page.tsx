"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";

import { adminLoginApi, adminMeApi } from "@/features/admin/api";
import { adminLoginSchema, type AdminLoginInput } from "@/lib/validations/admin-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useScopedI18n } from "@/i18n/provider";

export default function AdminLoginPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const router = useRouter();
  const searchParams = useSearchParams();

  const adminT = useScopedI18n("admin");

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [message, setMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    const init = async () => {
      try {
        await adminMeApi();
        router.replace(`/${locale}/admin`);
      } catch {
        // not logged in
      }
    };
    void init();
  }, [locale, router]);

  const onSubmit = async (data: AdminLoginInput) => {
    setMessage("");
    try {
      await adminLoginApi(data.email, data.password);
      const next = searchParams.get("next");
      const safeNext = next && next.startsWith(`/${locale}/admin`) ? next : `/${locale}/admin`;
      router.replace(safeNext);
    } catch {
      setMessage(adminT.t("incorrectCredentials"));
    }
  };

  return (
    <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-5xl place-items-center overflow-hidden px-4 py-8">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-4 h-72 w-72 rounded-full bg-emerald-200/35 blur-3xl dark:bg-emerald-400/20" />
        <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-emerald-100/60 blur-3xl dark:bg-emerald-500/16" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(5,150,105,0.13),transparent_38%),radial-gradient(circle_at_84%_72%,rgba(16,185,129,0.11),transparent_40%)] dark:bg-[radial-gradient(circle_at_18%_18%,rgba(16,185,129,0.2),transparent_36%),radial-gradient(circle_at_84%_72%,rgba(34,197,94,0.17),transparent_42%)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative w-full max-w-145 rounded-[1.75rem] border border-emerald-100/90 bg-white/96 p-8 shadow-[0_32px_80px_rgba(16,24,40,0.12)] backdrop-blur dark:border-[#2b3a35] dark:bg-[#16211e]/95 dark:shadow-[0_28px_64px_rgba(0,0,0,0.46)] md:p-11"
      >
        <div className="mb-8 flex items-start justify-between">
          <div>
            <p className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.23em] text-emerald-700 dark:border-[#3b5a4f] dark:bg-[#223630] dark:text-[#9fddc6]">{adminT.t("controlBadge")}</p>
            <h1 className="mt-4 text-[2rem] font-semibold tracking-[-0.03em] text-zinc-900 dark:text-[#f3f8f5]">{adminT.t("signInTitle")}</h1>
          </div>
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-emerald-300 bg-emerald-100 text-emerald-800 shadow-[0_6px_16px_rgba(16,80,64,0.14)] dark:border-[#58a486] dark:bg-[#1f3a31] dark:text-[#c6f3e2] dark:shadow-[0_10px_24px_rgba(0,0,0,0.36)]">
            <ShieldCheck className="h-6 w-6" />
          </span>
        </div>

        <p className="mb-8 text-sm leading-6 text-zinc-600 dark:text-[#b7cac3]">{adminT.t("secureAuthenticate")}</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2.5">
            <Label htmlFor="email" className="text-[13px] font-medium text-zinc-700 dark:text-[#c8d9d3]">{adminT.t("email")}</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 dark:text-[#95aca3]" />
              <Input id="email" type="email" className="gm-input h-12 pl-10 text-[15px]" {...register("email")} />
            </div>
            {errors.email ? <p className="text-xs text-rose-600 dark:text-rose-300">{errors.email.message}</p> : null}
          </div>

          <div className="space-y-2.5">
            <Label htmlFor="password" className="text-[13px] font-medium text-zinc-700 dark:text-[#c8d9d3]">{adminT.t("password")}</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 dark:text-[#95aca3]" />
              <Input id="password" type={showPassword ? "text" : "password"} className="gm-input h-12 pl-10 pr-10 text-[15px]" {...register("password")} />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 dark:text-[#9db4ac] dark:hover:bg-[#22352e] dark:hover:text-[#ebf4f1] dark:focus-visible:ring-[#41665a]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password ? <p className="text-xs text-rose-600 dark:text-rose-300">{errors.password.message}</p> : null}
          </div>

          <div className="flex items-center justify-between border-t border-zinc-100 pt-1 text-sm dark:border-[#31433d]">
            <label className="inline-flex items-center gap-2.5 text-zinc-600 dark:text-[#b7ccc5]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-200 dark:border-[#4b645b] dark:bg-[#17221f] dark:text-emerald-400 dark:focus:ring-emerald-500/30"
              />
              {adminT.t("rememberMe")}
            </label>
            <Link href={`/${locale}/auth/forgot-password`} className="font-medium text-emerald-700 transition hover:text-emerald-800 dark:text-[#8ed2bb] dark:hover:text-[#bcebdc]">
              {adminT.t("forgotPassword")}
            </Link>
          </div>

          {message ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">{message}</p> : null}

          <Button type="submit" disabled={isSubmitting} className="gm-btn-primary h-12 w-full text-base font-semibold text-white dark:text-white">
            {isSubmitting ? adminT.t("signingIn") : adminT.t("signIn")}
            {!isSubmitting ? <ArrowRight className="ml-2 h-4 w-4" /> : null}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
