import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const cookie = request.headers.get("cookie") ?? "";
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/orders/${id}`, { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json();
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/orders/${id}/status`, { method: "PATCH", cookie, body });
  return NextResponse.json(payload, { status: upstream.status });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const cookie = request.headers.get("cookie") ?? "";
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/orders/${id}`, { method: "DELETE", cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
