import { NextResponse } from "next/server";
import { getBackendApiBase } from "@/lib/server-api-base";
import { registerSchema, toFieldErrors } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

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
      name: parsed.data.fullName,
      email: parsed.data.email,
      password: parsed.data.password,
      phone: parsed.data.phoneNumber,
      country: parsed.data.country,
    };

    const upstream = await fetch(`${getBackendApiBase()}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(upstreamPayload)
    });

    if (!upstream.ok) {
      const upstreamData = await upstream.json().catch(() => ({}));
      const upstreamMessageRaw = typeof upstreamData?.message === "string" ? upstreamData.message : "";
      const upstreamMessage = upstreamMessageRaw.toLowerCase();

      if (upstreamMessage.includes("email") && upstreamMessage.includes("exists")) {
        return NextResponse.json(
          {
            message: "This email is already registered",
            fieldErrors: { email: ["This email is already registered"] }
          },
          { status: 409 }
        );
      }

      if (upstreamMessage.includes("name") && upstreamMessage.includes("required")) {
        return NextResponse.json(
          {
            message: "Please enter your full name",
            fieldErrors: { fullName: ["Please enter your full name"] }
          },
          { status: 400 }
        );
      }

      if (upstreamMessage.includes("route not found") || upstreamMessage.includes("cannot post")) {
        return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 502 });
      }

      return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 400 });
    }

    const data = await upstream.json();
    const response = NextResponse.json({ user: data.user }, { status: 201 });
    const setCookie = upstream.headers.get("set-cookie");

    if (setCookie) {
      response.headers.set("set-cookie", setCookie);
    }

    return response;
  } catch {
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
