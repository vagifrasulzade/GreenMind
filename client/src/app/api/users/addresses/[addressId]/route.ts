import { NextRequest } from "next/server";
import { proxyJson } from "@/lib/server-backend-proxy";

type Ctx = { params: Promise<{ addressId: string }> };

export async function PATCH(request: NextRequest, ctx: Ctx) {
  const { addressId } = await ctx.params;
  const body = await request.json();
  return proxyJson(request, `/users/addresses/${addressId}`, { method: "PATCH", jsonBody: body });
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  const { addressId } = await ctx.params;
  return proxyJson(request, `/users/addresses/${addressId}`, { method: "DELETE" });
}
