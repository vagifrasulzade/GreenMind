import { NextRequest, NextResponse } from "next/server";
import { getBackendApiBase } from "@/lib/server-api-base";

/** Forward the incoming request to Express with the same cookies (BFF). */
export async function proxyJson(
  request: NextRequest,
  backendPath: string,
  init: RequestInit & { jsonBody?: unknown } = {}
): Promise<NextResponse> {
  const cookie = request.headers.get("cookie") ?? "";
  const { jsonBody, ...rest } = init;
  const body =
    jsonBody !== undefined
      ? JSON.stringify(jsonBody)
      : rest.body !== undefined
        ? rest.body
        : ["GET", "HEAD"].includes(String(rest.method || "GET").toUpperCase())
          ? undefined
          : await request.text();

  const res = await fetch(`${getBackendApiBase()}${backendPath}`, {
    ...rest,
    body: body as BodyInit | undefined,
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
      ...(rest.headers as Record<string, string>),
    },
    cache: "no-store",
  });

  const text = await res.text();
  return new NextResponse(text, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") || "application/json" },
  });
}
