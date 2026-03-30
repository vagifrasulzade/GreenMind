import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";
import { adminCategorySchema } from "@/lib/validations/admin-category";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy("/admin/categories", { cookie });
  return NextResponse.json(payload, { status: upstream.status });
}

export async function POST(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json();
  const parsed = adminCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const { upstream, payload } = await adminProxy("/categories", { method: "POST", cookie, body: parsed.data });
  return NextResponse.json(payload, { status: upstream.status });
}

export async function DELETE(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy("/categories", { method: "DELETE", cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
