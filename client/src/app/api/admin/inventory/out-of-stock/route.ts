import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const q = request.nextUrl.searchParams.get("q") || "";
  const query = q ? `?q=${encodeURIComponent(q)}` : "";

  const { upstream, payload } = await adminProxy(`/inventory/out-of-stock${query}`, { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
