import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import { getAppMode } from "@/lib/mode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const querySchema = z.object({
  path: z.string().regex(/^[a-z0-9-]+\/[A-Za-z0-9._-]+$/),
});

function localPath(relative: string): string {
  return path.join(process.cwd(), ".local-data", "files", relative);
}

function readQuery(request: Request): { path: string } | null {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({ path: url.searchParams.get("path") ?? "" });
  return parsed.success ? parsed.data : null;
}

export async function PUT(request: Request): Promise<Response> {
  if (getAppMode() !== "demo") {
    return new Response(null, { status: 404 });
  }
  const query = readQuery(request);
  if (!query) {
    return Response.json({ error: "Bad path" }, { status: 400 });
  }
  const full = localPath(query.path);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, new Uint8Array(await request.arrayBuffer()));
  return Response.json({ ok: true });
}

export async function GET(request: Request): Promise<Response> {
  if (getAppMode() !== "demo") {
    return new Response(null, { status: 404 });
  }
  const query = readQuery(request);
  if (!query) {
    return Response.json({ error: "Bad path" }, { status: 400 });
  }
  try {
    const bytes = await readFile(localPath(query.path));
    return new Response(bytes, { headers: { "content-type": "application/pdf" } });
  } catch {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
}
