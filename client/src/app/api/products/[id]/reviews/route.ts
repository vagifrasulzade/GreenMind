import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/products/${id}/reviews`);
  return NextResponse.json(payload, { status: upstream.status });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy(`/products/${id}/reviews`, { method: "POST", body, cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
