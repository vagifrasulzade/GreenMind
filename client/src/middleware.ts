import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const locales = ["en", "az", "tr", "ru"];
const LOCALE_COOKIE_KEY = "NEXT_LOCALE";

function getLocaleFromPath(pathname: string): string | null {
  const maybeLocale = pathname.split("/")[1] || "";
  return locales.includes(maybeLocale) ? maybeLocale : null;
}

function isProtectedPath(pathname: string): boolean {
  return /^\/[^/]+\/profile(?:\/.*)?$/i.test(pathname);
}

function isAdminPath(pathname: string): boolean {
  return /^\/[^/]+\/admin(?:\/.*)?$/i.test(pathname);
}

function isAdminLoginPath(pathname: string): boolean {
  return /^\/[^/]+\/admin\/login\/?$/i.test(pathname);
}

function isAuthPath(pathname: string): boolean {
  return /^\/[^/]+\/(?:auth\/)?(login|register|forgot-password|reset-password)\/?$/i.test(pathname);
}

function isLegacyAuthPath(pathname: string): boolean {
  return /^\/[^/]+\/(login|register|forgot-password|reset-password)\/?$/i.test(pathname);
}

function toCanonicalAuthPath(pathname: string): string {
  return pathname.replace(/^\/(?:[^/]+)\/(login|register|forgot-password|reset-password)\/?$/i, (m, segment) => {
    const locale = m.split("/")[1];
    return `/${locale}/auth/${segment}`;
  });
}

function readJwtRole(tokenValue?: string): string | null {
  if (!tokenValue) return null;
  const parts = tokenValue.split(".");
  if (parts.length < 2) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = `${base64}${"=".repeat((4 - (base64.length % 4)) % 4)}`;
    const json = atob(padded);
    const payload = JSON.parse(json) as { role?: string };
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/_next") || pathname.includes(".")) return NextResponse.next();

  if (pathname.startsWith("/api")) {
    if (pathname.startsWith("/api/admin") && pathname !== "/api/admin/login") {
      const token = request.cookies.get("token")?.value;
      const role = readJwtRole(token);
      if (!token || role !== "admin") {
        return NextResponse.json({ message: "Admin access required" }, { status: 401 });
      }
    }
    return NextResponse.next();
  }

  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (!hasLocale) {
    const cookieLocale = request.cookies.get(LOCALE_COOKIE_KEY)?.value;
    const preferredLocale = locales.includes(cookieLocale || "") ? cookieLocale : "en";
    const url = request.nextUrl.clone();
    url.pathname = `/${preferredLocale}${pathname}`;
    return NextResponse.redirect(url);
  }

  const locale = getLocaleFromPath(pathname) || "en";
  const token = request.cookies.get("token")?.value;
  const nextAuthToken = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const hasNextAuthSession = Boolean(nextAuthToken?.sub || nextAuthToken?.email);
  const isAuthenticated = Boolean(token || hasNextAuthSession);
  const role = readJwtRole(token);
  const sessionRole = typeof nextAuthToken?.role === "string" ? nextAuthToken.role : null;
  const isAdminAuthenticated = (Boolean(token) && role === "admin") || sessionRole === "admin";

  if (isAdminPath(pathname)) {
    if (!isAdminAuthenticated && !isAdminLoginPath(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/admin/login`;
      url.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(url);
    }

    if (isAdminAuthenticated && isAdminLoginPath(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/admin`;
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  if (!isAuthenticated && isProtectedPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/auth/login`;
    url.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  if (isAuthenticated && isAuthPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/profile`;
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!isAuthenticated && isLegacyAuthPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = toCanonicalAuthPath(pathname);
    return NextResponse.redirect(url);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.cookies.set(LOCALE_COOKIE_KEY, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
