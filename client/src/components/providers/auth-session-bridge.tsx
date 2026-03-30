"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useAuthStore } from "@/store/auth.store";

/**
 * Mirrors NextAuth OAuth session into the existing auth store so legacy UI
 * (navbar/dashboard components) updates immediately after OAuth login.
 */
export function AuthSessionBridge() {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.email) return;

    // Keep backend auth token aligned for OAuth users (google/github) so
    // profile update/delete/payment endpoints work via existing backend guards.
    const provider = (session.user as { provider?: string }).provider;
    if (provider === "google" || provider === "github") {
      void fetch("/api/auth/oauth-sync", {
        method: "POST",
        credentials: "include",
      }).then(async (res) => {
        if (!res.ok) return;
        await useAuthStore.getState().me();
      });
    }

    useAuthStore.setState((state) => ({
      ...state,
      loading: false,
      user: {
        id: (session.user as { id?: string }).id ?? session.user.email ?? "oauth-user",
        name: session.user.name ?? "User",
        email: session.user.email,
        role: state.user?.role ?? "user",
        avatarUrl: session.user.image ?? null,
      },
    }));
  }, [session, status]);

  return null;
}
