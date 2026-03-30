import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const cookie = request.headers.get("cookie") ?? "";
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/admin/notifications/${id}/read`, { method: "PATCH", cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
