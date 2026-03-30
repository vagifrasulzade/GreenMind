import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function PATCH(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json();

  if (!body?.currentPassword || !body?.newPassword) {
    return NextResponse.json({ message: "Current and new password are required" }, { status: 400 });
  }

  const { upstream, payload } = await adminProxy("/users/password", {
    method: "PATCH",
    cookie,
    body: {
      currentPassword: body.currentPassword,
      newPassword: body.newPassword,
    },
  });

  return NextResponse.json(payload, { status: upstream.status });
}
