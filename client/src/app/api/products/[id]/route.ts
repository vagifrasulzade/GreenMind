import { NextRequest, NextResponse } from "next/server";

import { isAdminRequest } from "@/lib/admin/authorize";
import { adminProxy } from "@/lib/admin/server";
import { adminProductSchema } from "@/lib/validations/admin-product";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/products/${id}`);
  return NextResponse.json(payload, { status: upstream.status });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
    const { id } = await params;
    const defaultVariant = payload.variants?.find((item) => item?.isDefault) ?? payload.variants?.[0];
    const hasBestSeller = typeof payload.isBestSeller !== "undefined";
    const hasFeatured = typeof payload.isFeatured !== "undefined";
    const isBestSeller = hasBestSeller ? Boolean(payload.isBestSeller) : undefined;
    const isFeatured = hasFeatured ? Boolean(payload.isFeatured) : undefined;
    const upstreamBody = {
      name: payload.name,
      slug: payload.slug,
      shortDescription: payload.shortDescription,
      description: payload.description,
      status: payload.status,
      price: defaultVariant?.price ?? payload.price,
      comparePrice: defaultVariant?.discountPrice ?? payload.discountPrice,
      stock: defaultVariant?.stock ?? payload.stock,
      size: defaultVariant?.size,
      variants: payload.variants,
      tags: payload.tags,
      category: payload.category,
      image: payload.image || "",
      images: Array.isArray(payload.images) && payload.images.length > 0 ? payload.images : payload.image ? [payload.image] : undefined,
      isBestSeller,
      isBestSelling: isBestSeller,
      isFeatured,
    };
    const { upstream, payload: data } = await adminProxy(`/products/${id}`, { method: "PUT", cookie, body: upstreamBody });
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Admin access required" }, { status: 401 });
  }

  const cookie = request.headers.get("cookie") ?? "";
  const { id } = await params;
  const { upstream, payload } = await adminProxy(`/products/${id}`, { method: "DELETE", cookie });
  return NextResponse.json(payload, { status: upstream.status });
}
