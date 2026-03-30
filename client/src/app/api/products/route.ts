import { NextRequest, NextResponse } from "next/server";

import { isAdminRequest } from "@/lib/admin/authorize";
import { adminProxy } from "@/lib/admin/server";
import { adminProductSchema } from "@/lib/validations/admin-product";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = new URLSearchParams();
  const passthroughKeys = ["category", "size", "minPrice", "maxPrice", "sort", "page", "limit", "status", "bestSeller", "q"];

  for (const key of passthroughKeys) {
    const value = searchParams.get(key);
    if (value) query.set(key, value);
  }

  const { upstream, payload } = await adminProxy(`/products${query.toString() ? `?${query.toString()}` : ""}`);
  return NextResponse.json(payload, { status: upstream.status });
}

export async function POST(request: NextRequest) {
  try {
    if (!isAdminRequest(request)) {
      return NextResponse.json({ message: "Admin access required" }, { status: 401 });
    }

    const cookie = request.headers.get("cookie") ?? "";
    const body = await request.json();
    const parsed = adminProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const defaultVariant = payload.variants.find((item) => item?.isDefault) ?? payload.variants[0];
    const isBestSeller = Boolean(payload.isBestSeller);
    const isFeatured = Boolean(payload.isFeatured);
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
      isBestSeller,
      isBestSelling: isBestSeller,
      isFeatured,
    };

    const { upstream, payload: data } = await adminProxy("/products", { method: "POST", cookie, body: upstreamBody });
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 });
  }
}
