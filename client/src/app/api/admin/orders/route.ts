import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy("/admin/orders", { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}

export async function DELETE(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy("/admin/orders", { method: "DELETE", cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
