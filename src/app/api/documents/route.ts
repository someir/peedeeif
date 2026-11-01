import { cookies } from "next/headers";

import { z } from "zod";

import { getAppMode } from "@/lib/mode";
import { demoDocuments, localDataRoot, rememberUploaded } from "@/server/providers/demo/json-store";

export const runtime = "nodejs";

const rememberSchema = z.object({
  name: z.string().min(1).max(180),
  path: z.string().regex(/^demo-user\/[A-Za-z0-9._-]+$/),
});

const renameSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(180),
});

async function demoUser(): Promise<boolean> {
  if (getAppMode() !== "demo") {
    return false;
  }
  const jar = await cookies();
  return jar.get("peedeeif_demo")?.value === "1";
}

export async function POST(request: Request): Promise<Response> {
  if (!(await demoUser())) {
    return Response.json({ error: "Sign in to save this file." }, { status: 401 });
  }
  const parsed = rememberSchema.safeParse(await request.json());
  if (!parsed.success) {
    return Response.json({ error: "Check the file name and try again." }, { status: 400 });
  }
  try {
    const document = await rememberUploaded(localDataRoot(), "demo-user", parsed.data.name, parsed.data.path);
    return Response.json({ id: document.id });
  } catch {
    return Response.json({ error: "That file was not uploaded." }, { status: 400 });
  }
}

export async function PATCH(request: Request): Promise<Response> {
  if (!(await demoUser())) {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const parsed = renameSchema.safeParse(await request.json());
  if (!parsed.success) {
    return Response.json({ error: "Check the new name." }, { status: 400 });
  }
  await demoDocuments(localDataRoot()).rename("demo-user", parsed.data.id, parsed.data.name);
  return Response.json({ ok: true });
}

export async function DELETE(request: Request): Promise<Response> {
  if (!(await demoUser())) {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  const parsed = z.string().uuid().safeParse(id);
  if (!parsed.success) {
    return Response.json({ error: "Missing document." }, { status: 400 });
  }
  await demoDocuments(localDataRoot()).delete("demo-user", parsed.data);
  return Response.json({ ok: true });
}
