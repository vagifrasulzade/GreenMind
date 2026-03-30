import { NextResponse } from "next/server";

import { getBackendApiBase } from "@/lib/server-api-base";
import { forgotPasswordSchema, toFieldErrors } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          fieldErrors: toFieldErrors(parsed.error)
        },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${getBackendApiBase()}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data)
    });

    if (!upstream.ok) {
      return NextResponse.json({ message: "Unable to send reset instructions. Please try again." }, { status: 400 });
    }

    const data = await upstream.json().catch(() => ({}));

    return NextResponse.json(
      {
        message:
          typeof data?.message === "string" ? data.message : "If your email exists, reset instructions were sent."
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
