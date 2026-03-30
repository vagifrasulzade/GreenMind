import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  try {
    const cookie = request.headers.get("cookie") ?? "";
    const { upstream, payload } = await adminProxy("/auth/me", { cookie });

    if (!upstream.ok) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (payload?.user?.role !== "admin") {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    return NextResponse.json({ user: payload.user });
  } catch {
    return NextResponse.json({ message: "Failed to load admin session" }, { status: 500 });
  }
}
