import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { searchParams } = new URL(request.url);
  const query = searchParams.toString();
  const path = query ? `/admin/notifications?${query}` : "/admin/notifications";
  const { upstream, payload } = await adminProxy(path, { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}

export async function PATCH(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy("/admin/notifications/read-all", { method: "PATCH", cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
