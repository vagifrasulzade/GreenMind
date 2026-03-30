import { NextResponse } from "next/server";

import { adminLoginSchema } from "@/lib/validations/admin-auth";
import { adminProxy, proxyResponse } from "@/lib/admin/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = adminLoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid login input" }, { status: 400 });
    }

    const { upstream, payload } = await adminProxy("/auth/login", { method: "POST", body: parsed.data });

    if (!upstream.ok) {
      return NextResponse.json({ message: "Invalid admin email or password" }, { status: 401 });
    }

    const role = payload?.user?.role;
    if (role !== "admin") {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    return proxyResponse({ user: payload.user }, 200, upstream.headers.get("set-cookie"));
  } catch {
    return NextResponse.json({ message: "Admin login failed" }, { status: 500 });
  }
}
