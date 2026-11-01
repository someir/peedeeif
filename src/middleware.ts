import { NextResponse, type NextRequest } from "next/server";

import { hasDemoSession, requiresSession } from "@/server/session-guard";

export function middleware(request: NextRequest): NextResponse {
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
  matcher: ["/dashboard/:path*", "/account/:path*"],
};
