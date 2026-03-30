import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json().catch(() => ({}));
  const { id } = await params;

  const { upstream, payload } = await adminProxy(`/contact/admin/${id}/status`, {
    method: "PATCH",
    cookie,
    body,
  });

  return NextResponse.json(payload, { status: upstream.status });
}
