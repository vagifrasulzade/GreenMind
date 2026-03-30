import { NextRequest } from "next/server";
import { proxyJson } from "@/lib/server-backend-proxy";

export async function GET(request: NextRequest) {
  return proxyJson(request, "/users/currency/rates", { method: "GET" });
}
