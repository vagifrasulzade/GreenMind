import { NextResponse } from "next/server";
import { getBackendApiBase } from "@/lib/server-api-base";

type ProxyOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  cookie?: string;
};

export async function adminProxy(path: string, options: ProxyOptions = {}) {
  const upstream = await fetch(`${getBackendApiBase()}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.cookie ? { cookie: options.cookie } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  const payload = await upstream.json().catch(() => ({}));
  return { upstream, payload } as const;
}

export function proxyResponse(payload: unknown, status = 200, setCookie?: string | null) {
  const res = NextResponse.json(payload, { status });
  if (setCookie) res.headers.set("set-cookie", setCookie);
  return res;
}
