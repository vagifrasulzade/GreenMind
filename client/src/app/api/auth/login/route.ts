import { NextResponse } from "next/server";
import { getBackendApiBase } from "@/lib/server-api-base";
import { loginSchema, toFieldErrors } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          fieldErrors: toFieldErrors(parsed.error)
        },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${getBackendApiBase()}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data)
    });

    if (!upstream.ok) {
      const upstreamData = await upstream.json().catch(() => ({}));
      const upstreamMessage = typeof upstreamData?.message === "string" ? upstreamData.message.toLowerCase() : "";
      const isCredentialFailure =
        upstream.status === 401 ||
        ((upstream.status === 400 || upstream.status === 404) &&
          (upstreamMessage.includes("invalid") ||
            upstreamMessage.includes("credential") ||
            upstreamMessage.includes("email") ||
            upstreamMessage.includes("user") ||
            upstreamMessage.includes("not found")));

      if (isCredentialFailure) {
        return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });
      }

      return NextResponse.json({ message: "Login failed. Please try again." }, { status: 400 });
    }

    const data = await upstream.json();
    const response = NextResponse.json({ user: data.user }, { status: 200 });
    const setCookie = upstream.headers.get("set-cookie");

    if (setCookie) {
      response.headers.set("set-cookie", setCookie);
    }

    return response;
  } catch {
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
