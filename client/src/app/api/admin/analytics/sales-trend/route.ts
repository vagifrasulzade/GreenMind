import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const range = request.nextUrl.searchParams.get("range") || "7d";
  const { upstream, payload } = await adminProxy(`/admin/analytics/sales-trend?range=${encodeURIComponent(range)}`, { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
