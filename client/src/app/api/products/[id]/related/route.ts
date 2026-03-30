import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const limit = Math.max(1, Math.min(12, Number(request.nextUrl.searchParams.get("limit") || "4")));

  const baseRes = await adminProxy(`/products/${id}`);
  if (!baseRes.upstream.ok) {
    return NextResponse.json(baseRes.payload, { status: baseRes.upstream.status });
  }

  const base = baseRes.payload as { _id?: string; category?: { _id?: string }; tags?: string[] };
  const categoryId = base?.category?._id ? String(base.category._id) : "";
  const tags = Array.isArray(base?.tags) ? base.tags.map((item) => String(item || "").toLowerCase()).filter(Boolean) : [];

  const listRes = await adminProxy(`/products?status=active&limit=${Math.max(limit * 2, 8)}${categoryId ? `&category=${categoryId}` : ""}`);
  if (!listRes.upstream.ok) {
    return NextResponse.json(listRes.payload, { status: listRes.upstream.status });
  }

  const source = Array.isArray((listRes.payload as { products?: unknown[] })?.products)
    ? ((listRes.payload as { products?: unknown[] }).products as Array<{ _id?: string; tags?: string[] }>)
    : [];

  const scored = source
    .filter((item) => String(item?._id || "") !== String(base?._id || ""))
    .map((item) => {
      const itemTags = Array.isArray(item.tags) ? item.tags.map((tag) => String(tag || "").toLowerCase()) : [];
      const overlap = tags.filter((tag) => itemTags.includes(tag)).length;
      return { item, score: overlap };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);

  return NextResponse.json({ items: scored, total: scored.length });
}
