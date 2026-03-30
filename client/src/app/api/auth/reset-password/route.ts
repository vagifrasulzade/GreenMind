import { NextResponse } from "next/server";

import { getBackendApiBase } from "@/lib/server-api-base";
import { resetPasswordSchema, toFieldErrors } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          fieldErrors: toFieldErrors(parsed.error)
        },
        { status: 400 }
      );
    }

    const upstreamPayload = {
      token: parsed.data.token,
      password: parsed.data.password
    };

    const upstream = await fetch(`${getBackendApiBase()}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(upstreamPayload)
    });

    if (!upstream.ok) {
      const upstreamData = await upstream.json().catch(() => ({}));
      const upstreamMessage = typeof upstreamData?.message === "string" ? upstreamData.message : "";
      const isTokenError = /token|expired/i.test(upstreamMessage);

      return NextResponse.json(
        {
          message: upstreamMessage || "Unable to reset password. Please request a new reset link.",
          fieldErrors: isTokenError ? { token: ["Reset link is invalid or expired"] } : undefined
        },
        { status: 400 }
      );
    }

    const data = await upstream.json().catch(() => ({}));

    return NextResponse.json(
      {
        message: typeof data?.message === "string" ? data.message : "Password reset successful"
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
