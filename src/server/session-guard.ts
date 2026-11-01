export function requiresSession(pathname: string, hasSession: boolean): boolean {
  const guarded =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/account" ||
    pathname.startsWith("/account/");
  return guarded && !hasSession;
}

export function hasDemoSession(cookieValue: string | undefined): boolean {
  return cookieValue === "1";
}
