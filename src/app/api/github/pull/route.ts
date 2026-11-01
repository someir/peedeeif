import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { cookies } from "next/headers";
import { z } from "zod";

import { FILE_TOO_LARGE_MESSAGE, MAX_FILE_BYTES } from "@/lib/files/limits";
import { safeFileName } from "@/lib/files/safe-name";
import { getAppMode } from "@/lib/mode";
import { demoGitHub } from "@/server/providers/demo/github";
import { localDataRoot, rememberUploaded } from "@/server/providers/demo/json-store";

export const runtime = "nodejs";

const bodySchema = z.object({
  repo: z.string().regex(/^[A-Za-z0-9._-]+$/),
  file: z.string().regex(/^[A-Za-z0-9._/-]+$/),
  commit: z.string().regex(/^[0-9a-f]{40}$/).optional(),
});

export async function POST(request: Request): Promise<Response> {
  if (getAppMode() !== "demo") {
    return Response.json({ error: "Live GitHub is not available yet." }, { status: 501 });
  }
  const jar = await cookies();
  if (jar.get("peedeeif_demo")?.value !== "1") {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return Response.json({ error: "Choose a file from a connected repository." }, { status: 400 });
  }
  const github = demoGitHub(localDataRoot());
  const known = await github.listRepos("demo-user");
  if (!known.includes(parsed.data.repo)) {
    return Response.json({ error: "Connect that repository first." }, { status: 400 });
  }
  const bytes = await github.readFile("demo-user", parsed.data.repo, parsed.data.file, parsed.data.commit);
  if (bytes.byteLength > MAX_FILE_BYTES) {
    return Response.json({ error: FILE_TOO_LARGE_MESSAGE }, { status: 400 });
  }
  const name = safeFileName(parsed.data.file.split("/").pop() ?? "pulled.pdf");
  const storagePath = `demo-user/${randomUUID()}-${name}`;
  const full = path.join(localDataRoot(), "files", storagePath);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, bytes);
  const document = await rememberUploaded(localDataRoot(), "demo-user", name, storagePath);
  return Response.json({ id: document.id, name: document.name });
}

export async function GET(request: Request): Promise<Response> {
  if (getAppMode() !== "demo") {
    return new Response("Not available", { status: 501 });
  }
  const jar = await cookies();
  if (jar.get("peedeeif_demo")?.value !== "1") {
    return new Response("Sign in first.", { status: 401 });
  }
  const url = new URL(request.url);
  const parsed = bodySchema.safeParse({
    repo: url.searchParams.get("repo"),
    file: url.searchParams.get("file"),
    commit: url.searchParams.get("commit") ?? undefined,
  });
  if (!parsed.success) {
    return new Response("Choose a file from a connected repository.", { status: 400 });
  }
  const github = demoGitHub(localDataRoot());
  const bytes = await github.readFile("demo-user", parsed.data.repo, parsed.data.file, parsed.data.commit);
  if (bytes.byteLength > MAX_FILE_BYTES) {
    return new Response(FILE_TOO_LARGE_MESSAGE, { status: 400 });
  }
  return new Response(Buffer.from(bytes), {
    headers: { "content-type": "application/pdf", "content-disposition": "attachment" },
  });
}
