import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";

export async function GET(request: NextRequest) {
  const limit = Math.max(1, Number(request.nextUrl.searchParams.get("limit") || "8"));
  const { upstream, payload } = await adminProxy(`/products/best-sellers?limit=${Math.min(limit, 24)}`);

  if (!upstream.ok) {
    return NextResponse.json(payload, { status: upstream.status });
  }

  const list = Array.isArray(payload) ? payload : [];
  const items = list.map((product: {
    _id?: string;
    name?: string;
    title?: string;
    slug?: string;
    price?: number;
    stock?: number;
    image?: string;
    images?: string[];
    category?: { _id?: string; name?: string };
  }) => ({
    _id: String(product._id || ""),
    title: product.title || product.name || "Plant",
    slug: String(product.slug || ""),
    price: Number(product.price || 0),
    stock: Number(product.stock || 0),
    image: product.image || product.images?.[0] || "/images/products/placeholder.png",
    category: {
      _id: String(product.category?._id || ""),
      name: String(product.category?.name || "Uncategorized"),
    },
  }));

  return NextResponse.json({ items, total: items.length });
}
