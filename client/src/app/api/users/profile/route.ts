import { NextRequest } from "next/server";
import { proxyJson } from "@/lib/server-backend-proxy";

export async function GET(request: NextRequest) {
  return proxyJson(request, "/users/profile");
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  return proxyJson(request, "/users/profile", { method: "PATCH", jsonBody: body });
}
