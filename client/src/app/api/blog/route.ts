import { NextRequest, NextResponse } from "next/server";

import { isAdminRequest } from "@/lib/admin/authorize";
import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") || "";
  const status = request.nextUrl.searchParams.get("status") || "";
  const limit = request.nextUrl.searchParams.get("limit") || "";

  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (status) query.set("status", status);
  if (limit) query.set("limit", limit);

  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy(`/blog${query.toString() ? `?${query.toString()}` : ""}`, { cookie });

  return NextResponse.json(payload, { status: upstream.status });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Admin access required" }, { status: 401 });
  }

  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json().catch(() => ({}));

  const { upstream, payload } = await adminProxy("/blog", {
    method: "POST",
    cookie,
    body,
  });

  return NextResponse.json(payload, { status: upstream.status });
}
