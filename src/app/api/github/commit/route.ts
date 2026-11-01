import { readFile } from "node:fs/promises";
import path from "node:path";

import { cookies } from "next/headers";
import { z } from "zod";

import { FILE_TOO_LARGE_MESSAGE, MAX_FILE_BYTES } from "@/lib/files/limits";
import { getAppMode } from "@/lib/mode";
import { demoGitHub } from "@/server/providers/demo/github";
import { localDataRoot } from "@/server/providers/demo/json-store";

export const runtime = "nodejs";

const bodySchema = z.object({
  storagePath: z.string().regex(/^demo-user\/[A-Za-z0-9._-]+$/),
  repo: z.string().regex(/^[A-Za-z0-9._-]+$/),
  branch: z.string().regex(/^[A-Za-z0-9._/-]+$/),
  filePath: z.string().regex(/^[A-Za-z0-9._/-]+$/),
  message: z.string().min(1).max(200),
  overwrite: z.boolean(),
});

export async function POST(request: Request): Promise<Response> {
  if (getAppMode() !== "demo") {
    return Response.json({ error: "Live GitHub commits are not available yet." }, { status: 501 });
  }
  const jar = await cookies();
  if (jar.get("peedeeif_demo")?.value !== "1") {
    return Response.json({ error: "Sign in to commit this file." }, { status: 401 });
  }
  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return Response.json({ error: "Check the repository, branch and file path." }, { status: 400 });
  }
  const full = path.join(localDataRoot(), "files", parsed.data.storagePath);
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await readFile(full));
  } catch {
    return Response.json({ error: "Upload the file before committing it." }, { status: 400 });
  }
  if (bytes.byteLength > MAX_FILE_BYTES) {
    return Response.json({ error: FILE_TOO_LARGE_MESSAGE }, { status: 400 });
  }
  try {
    const result = await demoGitHub(localDataRoot()).commit({
      userId: "demo-user",
      repo: parsed.data.repo,
      branch: parsed.data.branch,
      filePath: parsed.data.filePath,
      message: parsed.data.message,
      bytes,
      overwrite: parsed.data.overwrite,
    });
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The commit failed.";
    return Response.json({ error: message }, { status: 400 });
  }
}
