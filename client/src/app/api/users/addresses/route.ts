import { NextRequest } from "next/server";
import { proxyJson } from "@/lib/server-backend-proxy";

export async function GET(request: NextRequest) {
  return proxyJson(request, "/users/addresses");
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  return proxyJson(request, "/users/addresses", { method: "POST", jsonBody: body });
}
