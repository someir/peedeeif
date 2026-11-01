import { NextResponse, type NextRequest } from "next/server";

import { memoryLimiter } from "@/server/rate-limit";
import { hasDemoSession, requiresSession } from "@/server/session-guard";

export function middleware(request: NextRequest): NextResponse {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const key = `${request.nextUrl.pathname}:${forwarded || "local"}`;
    if (!memoryLimiter.allow(key, Date.now())) {
      return NextResponse.json(
        { error: "Too many requests. Wait a moment and try again." },
        { status: 429 },
      );
    }
  }
  const demo = hasDemoSession(request.cookies.get("peedeeif_demo")?.value);
  const live = request.cookies.getAll().some((cookie) => cookie.name.startsWith("sb-"));
  if (requiresSession(request.nextUrl.pathname, demo || live)) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/account/:path*", "/api/:path*"],
};
