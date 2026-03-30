import { NextRequest } from "next/server";
import { proxyJson } from "@/lib/server-backend-proxy";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(request: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return proxyJson(request, `/notifications/${id}`, { method: "DELETE" });
}
