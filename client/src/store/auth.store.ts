"use client";

import { create } from "zustand";

export type UserPreferences = {
  theme: "light" | "dark" | "system";
  currency: "USD" | "TRY" | "AZN" | "RUB";
  emailNotifications: boolean;
  marketingEmails: boolean;
  orderUpdates: boolean;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  avatarUrl?: string | null;
  phone?: string | null;
  bio?: string | null;
  dateOfBirth?: string | null;
  country?: string | null;
  city?: string | null;
  address?: string | null;
  preferences?: UserPreferences | null;
};

async function readAuthJson(res: Response): Promise<{ user?: User; message?: string }> {
  return (await res.json().catch(() => ({}))) as { user?: User; message?: string };
}

type AuthState = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  me: () => Promise<void>;
};

/** Same-origin `/api/auth/*` so httpOnly cookies set on :3000 are forwarded to Express via BFF routes. */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  login: async (email, password) => {
    set({ loading: true });
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password })
      });
      const data = await readAuthJson(res);
      set({ user: res.ok && data.user ? data.user : null });
    } finally {
      set({ loading: false });
    }
  },
  register: async (name, email, password) => {
    set({ loading: true });
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullName: name,
          email,
          password,
          confirmPassword: password,
          country: "AZ",
          phoneNumber: "+994 50 000 00 00",
          acceptTerms: true
        })
      });
      const data = await readAuthJson(res);
      set({ user: res.ok && data.user ? data.user : null });
    } finally {
      set({ loading: false });
    }
  },
  logout: async () => {
    set({ loading: true });
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      set({ user: null });
    } finally {
      set({ loading: false });
    }
  },
  me: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (!res.ok) {
        set({ user: null });
        return;
      }
      const data = await readAuthJson(res);
      set({ user: data.user ?? null });
    } catch {
      set({ user: null });
    } finally {
      set({ loading: false });
    }
  },
}));
