import { NextRequest } from "next/server";
import { proxyJson } from "@/lib/server-backend-proxy";

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  return proxyJson(request, "/users/preferences", { method: "PATCH", jsonBody: body });
}
