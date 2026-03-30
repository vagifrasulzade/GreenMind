import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

function toDayKey(value: string | Date) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleDateString("en-US", { weekday: "short" });
}

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy("/admin/orders", { cookie });
  if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status });

  const daily = new Map<string, { revenue: number; orders: number }>();
  for (const order of payload ?? []) {
    const day = toDayKey(order.createdAt);
    const current = daily.get(day) ?? { revenue: 0, orders: 0 };
    current.revenue += Number(order.total || 0);
    current.orders += 1;
    daily.set(day, current);
  }

  const data = Array.from(daily.entries()).map(([name, value]) => ({ name, ...value }));
  return NextResponse.json(data);
}
