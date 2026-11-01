import { cookies } from "next/headers";

import { z } from "zod";

import { getAppMode } from "@/lib/mode";
import { demoUploadTarget } from "@/server/providers/upload-target";

export const runtime = "nodejs";

const bodySchema = z.object({
  name: z.string().min(1).max(180),
});

export async function POST(request: Request): Promise<Response> {
  if (getAppMode() !== "demo") {
    return Response.json({ error: "Live uploads need a Supabase project." }, { status: 501 });
  }
  const jar = await cookies();
  if (jar.get("peedeeif_demo")?.value !== "1") {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return Response.json({ error: "Check the file name." }, { status: 400 });
  }
  const ticket = await demoUploadTarget().createTicket("demo-user", parsed.data.name);
  return Response.json(ticket);
}
