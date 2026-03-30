import { NextRequest, NextResponse } from "next/server";

import { isAdminRequest } from "@/lib/admin/authorize";
import { adminProxy } from "@/lib/admin/server";
import { proxyJson } from "@/lib/server-backend-proxy";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return proxyJson(request, `/orders/${id}`, { method: "GET" });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Admin access required" }, { status: 401 });
  }

  const cookie = request.headers.get("cookie") ?? "";
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/orders/${id}`, { method: "DELETE", cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
