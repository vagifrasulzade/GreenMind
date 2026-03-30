import { NextRequest } from "next/server";
import { proxyJson } from "@/lib/server-backend-proxy";

export async function PATCH(request: NextRequest) {
  return proxyJson(request, "/notifications/read-all", { method: "PATCH", jsonBody: {} });
}
