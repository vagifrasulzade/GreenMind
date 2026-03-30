import { NextRequest } from "next/server";
import { proxyJson } from "@/lib/server-backend-proxy";

export async function DELETE(request: NextRequest) {
  const body = await request.json();
  return proxyJson(request, "/users/account", { method: "DELETE", jsonBody: body });
}
