import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const cookie = request.headers.get("cookie") ?? "";
  const { id } = await params;
  if (!id || id === "undefined" || id === "null" || !OBJECT_ID_REGEX.test(id)) {
    return NextResponse.json({ message: "Invalid customer id" }, { status: 400 });
  }
  const { upstream, payload } = await adminProxy(`/admin/users/${id}`, { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json();
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/admin/users/${id}`, { method: "PATCH", cookie, body });
  return NextResponse.json(payload, { status: upstream.status });
}
