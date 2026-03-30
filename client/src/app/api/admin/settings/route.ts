import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";
import { adminSettingsSchema } from "@/lib/validations/admin-settings";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy("/auth/me", { cookie });

  if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status });

  const user = payload?.user;
  return NextResponse.json({
    fullName: user?.name || "",
    email: user?.email || "",
    orderUpdates: Boolean(user?.preferences?.orderUpdates ?? true),
    stockAlerts: Boolean(user?.preferences?.emailNotifications ?? true),
    theme: user?.preferences?.theme || "system",
    currency: user?.preferences?.currency || "USD",
  });
}

export async function PATCH(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json();
  const parsed = adminSettingsSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const data = parsed.data;

  const [profile, preferences] = await Promise.all([
    adminProxy("/users/profile", {
      method: "PATCH",
      cookie,
      body: { name: data.fullName, email: data.email },
    }),
    adminProxy("/users/preferences", {
      method: "PATCH",
      cookie,
      body: {
        theme: data.theme,
        currency: data.currency,
        orderUpdates: data.orderUpdates,
        emailNotifications: data.stockAlerts,
      },
    }),
  ]);

  if (!profile.upstream.ok) return NextResponse.json(profile.payload, { status: profile.upstream.status });
  if (!preferences.upstream.ok) return NextResponse.json(preferences.payload, { status: preferences.upstream.status });

  return NextResponse.json({ message: "Settings updated successfully" });
}
