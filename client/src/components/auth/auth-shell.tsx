"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { AuthVisualPanel, type AuthVisualVariant } from "@/components/auth/auth-visual-panel";

export interface AuthShellProps {
  children: ReactNode;
  variant?: AuthVisualVariant;
  quote: string;
  tagline?: string;
  /** Taller forms (register): vertically center column content in the viewport */
  verticalAlign?: "stretch" | "center";
}

export function AuthShell({
  children,
  variant = "login",
  quote,
  tagline,
  verticalAlign = "stretch"
}: AuthShellProps) {
  const center = verticalAlign === "center";

  return (
    <div
      className={`auth-theme relative overflow-hidden bg-linear-to-b from-[#fafcfb] via-[#f6fbfa] to-[#eef8f4] px-4 dark:from-[#111a17] dark:via-[#13201c] dark:to-[#0f1714] sm:px-6 lg:px-10 ${
        center
          ? "flex min-h-dvh flex-col justify-center py-8 sm:py-10 lg:py-12"
          : "py-10 sm:py-12 lg:py-14"
      }`}
    >
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#dff2ec]/70 blur-3xl dark:bg-emerald-400/20" />
      <div className="pointer-events-none absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-[#e5f4ef]/80 blur-3xl dark:bg-emerald-500/18" />
      <div className="pointer-events-none absolute left-1/3 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[#cfe8e0]/35 blur-3xl dark:bg-emerald-300/12" />

      <div className="relative mx-auto w-full max-w-6xl xl:max-w-7xl">
        <div
          className={`grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-10 xl:gap-14 ${
            center ? "items-center" : "items-stretch"
          }`}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 flex w-full items-center justify-center lg:justify-end lg:pr-2"
          >
            <div className="w-full max-w-110 xl:max-w-115">{children}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="order-2"
          >
            <AuthVisualPanel
              variant={variant}
              quote={quote}
              tagline={tagline}
              compactHeight={variant === "register"}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
