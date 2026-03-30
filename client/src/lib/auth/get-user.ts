import { cookies } from "next/headers";
import { getBackendApiBase } from "@/lib/server-api-base";

export type SessionUser = {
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
  preferences?: {
    theme: "light" | "dark" | "system";
    emailNotifications: boolean;
    marketingEmails: boolean;
    orderUpdates: boolean;
  };
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const all = cookieStore.getAll();
  const cookieHeader = all.map((c) => `${c.name}=${c.value}`).join("; ");
  if (!cookieHeader) return null;

  try {
    const res = await fetch(`${getBackendApiBase()}/auth/me`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: SessionUser };
    return data.user ?? null;
  } catch {
    return null;
  }
}
