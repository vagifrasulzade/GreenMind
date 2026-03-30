import { NextRequest } from "next/server";

import { proxyJson } from "@/lib/server-backend-proxy";

export async function GET(request: NextRequest) {
  return proxyJson(request, "/orders", { method: "GET" });
}

export async function POST(request: NextRequest) {
  return proxyJson(request, "/orders", { method: "POST" });
}
