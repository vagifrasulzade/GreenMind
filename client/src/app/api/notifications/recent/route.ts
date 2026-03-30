import { NextRequest } from "next/server";
import { proxyJson } from "@/lib/server-backend-proxy";

export async function GET(request: NextRequest) {
  const res = await proxyJson(request, "/notifications", { method: "GET" });
  if (!res.ok) return res;

  const data = (await res.json().catch(() => [])) as unknown;
  const list = Array.isArray(data) ? data.slice(0, 4) : [];
  return Response.json(list, { status: 200 });
}
