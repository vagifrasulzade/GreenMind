import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const { upstream, payload } = await adminProxy("/contact", {
    method: "POST",
    body,
  });

  return NextResponse.json(payload, { status: upstream.status });
}
