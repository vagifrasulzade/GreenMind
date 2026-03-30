"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { CurrencyProvider } from "@/components/providers/currency-provider";
import { AuthSessionBridge } from "@/components/providers/auth-session-bridge";
import { ThemedToaster } from "@/components/providers/themed-toaster";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthSessionBridge />
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        storageKey="greenmind-theme"
        disableTransitionOnChange
      >
        <CurrencyProvider>{children}</CurrencyProvider>
        <ThemedToaster />
      </ThemeProvider>
    </SessionProvider>
  );
}
