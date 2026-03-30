import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const threshold = Number(request.nextUrl.searchParams.get("threshold") || "15");
  const q = request.nextUrl.searchParams.get("q") || "";
  const query = q ? `?q=${encodeURIComponent(q)}` : "";
  const { upstream, payload } = await adminProxy(`/inventory/low-stock${query}`, { cookie });
  if (!upstream.ok) {
    return NextResponse.json(payload, { status: upstream.status });
  }

  const items = Array.isArray((payload as { items?: unknown[] })?.items)
    ? (payload as { items: Array<{ _id: string; name: string; stock: number; price: number; images?: string[]; category?: { name?: string }; status?: string; updatedAt?: string }> }).items
    : [];

  return NextResponse.json(
    {
      items: items.map((item) => ({
        id: item._id,
        name: item.name,
        category: item.category?.name || "General",
        stock: Number(item.stock || 0),
        price: Number(item.price || 0),
        image: item.images?.[0] || "",
        status: item.status || "low_stock",
        updatedAt: item.updatedAt,
      })),
      threshold,
    },
    { status: upstream.status }
  );
}
