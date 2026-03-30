import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy("/admin/dashboard/action-items", { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
