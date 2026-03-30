import { NextRequest, NextResponse } from "next/server";

import { adminProxy, proxyResponse } from "@/lib/admin/server";

export async function POST(request: NextRequest) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const { upstream, payload } = await adminProxy("/auth/logout", { method: "POST", cookie });
    return proxyResponse(payload ?? { message: "Logged out" }, upstream.status, upstream.headers.get("set-cookie"));
  } catch {
    return NextResponse.json({ message: "Logout failed" }, { status: 500 });
  }
}
