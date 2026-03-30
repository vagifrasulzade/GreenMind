import { NextRequest, NextResponse } from "next/server";

import { adminProxy } from "@/lib/admin/server";
import { adminProductSchema } from "@/lib/validations/admin-product";

export async function GET(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const { upstream, payload } = await adminProxy("/admin/products", { cookie });
  if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status });

  const { searchParams } = request.nextUrl;
  const q = (searchParams.get("q") || "").toLowerCase();
  const category = (searchParams.get("category") || "all").toLowerCase();
  const status = (searchParams.get("status") || "all").toLowerCase();
  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const limit = Math.max(1, Number(searchParams.get("limit") || "20"));

  const filtered = (payload ?? []).filter((product: { name?: string; category?: { name?: string }; stock?: number }) => {
    const name = String(product.name || "").toLowerCase();
    const cat = String(product.category?.name || "").toLowerCase();
    const stock = Number(product.stock ?? 0);
    const inferredStatus = stock === 0 ? "draft" : stock < 15 ? "low-stock" : "active";

    const passQ = q ? name.includes(q) : true;
    const passCategory = category === "all" ? true : cat.includes(category);
    const passStatus = status === "all" ? true : inferredStatus === status;
    return passQ && passCategory && passStatus;
  });

  const start = (page - 1) * limit;
  return NextResponse.json({
    items: filtered.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
    },
  });
}

export async function POST(request: NextRequest) {
  const cookie = request.headers.get("cookie") ?? "";
  const body = await request.json();
  const parsed = adminProductSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const payload = parsed.data;
  const defaultVariant = payload.variants.find((item) => item.isDefault) ?? payload.variants[0];
  const upstreamBody = {
    name: payload.name,
    slug: payload.slug,
    shortDescription: payload.shortDescription,
    description: payload.description,
    status: payload.status,
    price: defaultVariant?.price ?? payload.price ?? 0,
    comparePrice: defaultVariant?.discountPrice ?? payload.discountPrice ?? 0,
    stock: defaultVariant?.stock ?? payload.stock ?? 0,
    size: defaultVariant?.size ?? "M",
    variants: payload.variants,
    tags: payload.tags || [],
    category: payload.category,
    image: payload.image || "",
    images: Array.isArray(payload.images) && payload.images.length > 0 ? payload.images : payload.image ? [payload.image] : [],
    isBestSeller: payload.isBestSeller,
    isFeatured: payload.isFeatured,
  };

  const { upstream, payload: data } = await adminProxy("/products", { method: "POST", cookie, body: upstreamBody });
  return NextResponse.json(data, { status: upstream.status });
}
