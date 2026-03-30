import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const cookie = request.headers.get("cookie") ?? "";
  const { slug } = await params;
  const { upstream, payload } = await adminProxy(`/blog/slug/${encodeURIComponent(slug)}`, { cookie });

  return NextResponse.json(payload, { status: upstream.status });
}
