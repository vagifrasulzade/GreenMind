import type { AuthResponse } from "./types";

async function parseAuth(res: Response): Promise<AuthResponse> {
  const data = (await res.json().catch(() => ({}))) as AuthResponse & { message?: string };
  if (!res.ok) throw new Error(typeof data.message === "string" ? data.message : "Request failed");
  return data;
}

export const loginApi = async (email: string, password: string) => {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  return parseAuth(res);
};

/** Prefer the full registration form; this hits the BFF with a minimal valid payload for legacy callers. */
export const registerApi = async (name: string, email: string, password: string) => {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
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
  return parseAuth(res);
};

export const logoutApi = async () => {
  const res = await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  return res.json().catch(() => ({ message: "Logged out" }));
};

export const meApi = async () => {
  const res = await fetch("/api/auth/me", { credentials: "include" });
  return parseAuth(res);
};
