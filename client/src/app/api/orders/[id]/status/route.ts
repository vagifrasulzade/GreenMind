import { NextRequest, NextResponse } from "next/server";

import { isAdminRequest } from "@/lib/admin/authorize";
import { adminProxy } from "@/lib/admin/server";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Admin access required" }, { status: 401 });
  }

  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json();
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/orders/${id}/status`, { method: "PATCH", cookie, body });
  return NextResponse.json(payload, { status: upstream.status });
}
