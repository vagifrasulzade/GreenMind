import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const q = request.nextUrl.searchParams.get("q") || "";
  const status = request.nextUrl.searchParams.get("status") || "";
  const limit = request.nextUrl.searchParams.get("limit") || "";

  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (status) query.set("status", status);
  if (limit) query.set("limit", limit);

  const { upstream, payload } = await adminProxy(`/blog${query.toString() ? `?${query.toString()}` : ""}`, { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}

export async function POST(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json().catch(() => ({}));

  const { upstream, payload } = await adminProxy("/blog", {
    method: "POST",
    cookie,
    body,
  });

  return NextResponse.json(payload, { status: upstream.status });
}
