import type { NextRequest } from "next/server";

function readJwtRole(tokenValue?: string): string | null {
  if (!tokenValue) return null;
  const parts = tokenValue.split(".");
  if (parts.length < 2) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = `${base64}${"=".repeat((4 - (base64.length % 4)) % 4)}`;
    const json = Buffer.from(padded, "base64").toString("utf8");
    const payload = JSON.parse(json) as { role?: string };
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

export function isAdminRequest(request: NextRequest): boolean {
  const token = request.cookies.get("token")?.value;
  const role = readJwtRole(token);
  return Boolean(token) && role === "admin";
}
