import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const status = request.nextUrl.searchParams.get("status");
  const { upstream, payload } = await adminProxy(`/admin/reviews${status ? `?status=${status}` : ""}`, { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
