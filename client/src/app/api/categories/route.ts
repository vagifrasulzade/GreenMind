import { NextRequest, NextResponse } from "next/server";

import { isAdminRequest } from "@/lib/admin/authorize";
import { adminProxy } from "@/lib/admin/server";

export async function GET() {
  const { upstream, payload } = await adminProxy("/categories");
  return NextResponse.json(payload, { status: upstream.status });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Admin access required" }, { status: 401 });
  }

  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json();
  const { upstream, payload } = await adminProxy("/categories", { method: "POST", cookie, body });
  return NextResponse.json(payload, { status: upstream.status });
}
