"use client";

import type { ReactNode } from "react";
import { useSelectedLayoutSegments } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

type ChromeGateProps = {
  locale: string;
  children: ReactNode;
};

const HIDE_CHROME_ROOT_SEGMENTS = new Set([
  // account/profile pages
  "profile",
  "dashboard",
  // auth pages use AuthShell (no public navbar/footer)
  "login",
  "register",
  "forgot-password",
  "reset-password",
  "auth",
  // keep admin clean (has its own layout/sidebar)
  "admin",
]);

export default function ChromeGate({ locale, children }: ChromeGateProps) {
  const segments = useSelectedLayoutSegments();
  const root = segments?.[0] ?? "";
  const shouldHideChrome = HIDE_CHROME_ROOT_SEGMENTS.has(root);

  if (shouldHideChrome) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <div className="min-h-screen">
      <Navbar locale={locale} />
      <main>{children}</main>
      <Footer locale={locale} />
    </div>
  );
}

