import { NextRequest, NextResponse } from "next/server";
import { getBackendApiBase } from "@/lib/server-api-base";

export async function POST(request: NextRequest) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const upstream = await fetch(`${getBackendApiBase()}/auth/logout`, {
      method: "POST",
      headers: cookie ? { cookie } : {}
    });

    const payload = await upstream.json().catch(() => ({ message: "Logged out" }));
    const response = NextResponse.json(payload, { status: upstream.status });
    const setCookie = upstream.headers.get("set-cookie");
    if (setCookie) {
      response.headers.set("set-cookie", setCookie);
    }
    return response;
  } catch {
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
