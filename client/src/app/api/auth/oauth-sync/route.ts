import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { getBackendApiBase } from "@/lib/server-api-base";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const sessionUser = session.user as { provider?: string; providerAccountId?: string; image?: string | null };
  let provider = sessionUser.provider;
  if (provider !== "google" && provider !== "github") {
    // Fallback for older sessions that do not yet carry provider in JWT.
    provider = sessionUser.image?.includes("githubusercontent.com") ? "github" : "google";
  }

  const upstream = await fetch(`${getBackendApiBase()}/auth/oauth-sync`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-oauth-sync-key": process.env.OAUTH_SYNC_SECRET || process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "",
    },
    body: JSON.stringify({
      email: session.user.email,
      name: session.user.name || "User",
      avatarUrl: session.user.image || "",
      provider,
      providerAccountId: sessionUser.providerAccountId || "",
    }),
    cache: "no-store",
  });

  const payload = await upstream.text();
  const response = new NextResponse(payload || "{}", {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("content-type") || "application/json" },
  });

  const setCookie = upstream.headers.get("set-cookie");
  if (setCookie) {
    response.headers.set("set-cookie", setCookie);
  }

  return response;
}
