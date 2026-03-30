import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const q = request.nextUrl.searchParams.get("q") || "";
  const status = request.nextUrl.searchParams.get("status") || "";

  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (status) query.set("status", status);

  const { upstream, payload } = await adminProxy(`/contact/admin${query.toString() ? `?${query.toString()}` : ""}`, { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
