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
    const variants = Array.isArray(payload.variants) ? payload.variants : [];
    const sizePayload = Array.isArray(payload.sizes) && payload.sizes.length > 0
      ? payload.sizes
      : variants.map((variant) => ({
          name: variant.size,
          price: Number(variant.price || 0),
          stock: Number(variant.stock || 0),
        }));
    const hasSizeBased = variants.length > 0 || sizePayload.length > 0;
    const defaultVariant = variants.find((item) => item?.isDefault) ?? variants[0];
    const totalStock = hasSizeBased
      ? variants.reduce((sum, item) => sum + Number(item?.stock || 0), 0)
      : Number(payload.stock ?? 0);
    const hasBestSeller = typeof payload.isBestSeller !== "undefined";
    const hasFeatured = typeof payload.isFeatured !== "undefined";
    const isBestSeller = hasBestSeller ? Boolean(payload.isBestSeller) : undefined;
    const isFeatured = hasFeatured ? Boolean(payload.isFeatured) : undefined;
    const upstreamBody = {
      name: payload.name,
      slug: payload.slug,
      sku: payload.sku,
      shortDescription: payload.shortDescription,
      description: payload.description,
      status: payload.status,
      price: hasSizeBased ? defaultVariant?.price ?? payload.price : payload.price,
      comparePrice: hasSizeBased ? defaultVariant?.discountPrice ?? payload.discountPrice : payload.discountPrice,
      stock: totalStock,
      size: hasSizeBased ? defaultVariant?.size ?? "" : undefined,
      variants: hasSizeBased ? variants : undefined,
      sizes: hasSizeBased ? sizePayload : undefined,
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
