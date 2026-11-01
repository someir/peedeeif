import { cookies } from "next/headers";
import { z } from "zod";

import { getAppMode } from "@/lib/mode";
import { demoGitHub } from "@/server/providers/demo/github";
import { localDataRoot } from "@/server/providers/demo/json-store";

export const runtime = "nodejs";

const query = z.object({
  repo: z.string().regex(/^[A-Za-z0-9._-]+$/),
  file: z.string().regex(/^[A-Za-z0-9._/-]+$/).optional(),
});

export async function GET(request: Request): Promise<Response> {
  if (getAppMode() !== "demo") {
    return Response.json({ error: "Live GitHub is not available yet." }, { status: 501 });
  }
  const jar = await cookies();
  if (jar.get("peedeeif_demo")?.value !== "1") {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }
  const url = new URL(request.url);
  const parsed = query.safeParse({ repo: url.searchParams.get("repo"), file: url.searchParams.get("file") ?? undefined });
  if (!parsed.success) {
    return Response.json({ error: "Choose a connected repository." }, { status: 400 });
  }
  const github = demoGitHub(localDataRoot());
  const known = await github.listRepos("demo-user");
  if (!known.includes(parsed.data.repo)) {
    return Response.json({ error: "Connect that repository first." }, { status: 400 });
  }
  if (!parsed.data.file) {
    return Response.json({ files: await github.listFiles("demo-user", parsed.data.repo) });
  }
  return Response.json({ versions: await github.versions("demo-user", parsed.data.repo, parsed.data.file) });
}
