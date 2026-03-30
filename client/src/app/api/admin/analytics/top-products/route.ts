import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const limit = request.nextUrl.searchParams.get("limit") || "5";
  const { upstream, payload } = await adminProxy(`/admin/analytics/top-products?limit=${encodeURIComponent(limit)}`, { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
