import { NextResponse } from "next/server";

import { getAppMode } from "@/lib/mode";

export const runtime = "nodejs";

export async function POST(): Promise<Response> {
  if (getAppMode() !== "demo") {
    return NextResponse.json({ error: "Demo login is only available in demo mode." }, { status: 404 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set("peedeeif_demo", "1", { httpOnly: true, sameSite: "lax", path: "/" });
  return response;
}

export async function DELETE(): Promise<Response> {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("peedeeif_demo", "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
