import { NextResponse } from "next/server";

export const runtime = "nodejs";

export function GET(): Response {
  return NextResponse.json(
    { error: "GitHub sign-in needs the Supabase project. It is not available on this computer yet." },
    { status: 501 },
  );
}
